# make_demo_data.R
# Creates MADE-UP files with the same column layout as the WRDS downloads, so
# that the notebook can be tested without licensed data. Nothing in these files
# is real. Never report a number that comes from them.
suppressPackageStartupMessages(library(tidyverse))
set.seed(7126)

n_firms <- 620
countries <- c(ESP = 95, GBR = 110, DEU = 80, SWE = 75, FRA = 55, CHE = 35,
               BEL = 30, NLD = 20, FIN = 15, NOR = 15, ITA = 15, GGY = 20,
               JEY = 10, LUX = 12, AUT = 8, DNK = 8, POL = 6, GRC = 4,
               USA = 4, ISR = 3)
currency_of <- c(ESP = "EUR", GBR = "GBP", DEU = "EUR", SWE = "SEK", FRA = "EUR",
                 CHE = "CHF", BEL = "EUR", NLD = "EUR", FIN = "EUR", NOR = "NOK",
                 ITA = "EUR", GGY = "GBP", JEY = "GBP", LUX = "EUR", AUT = "EUR",
                 DNK = "DKK", POL = "PLN", GRC = "EUR", USA = "USD", ISR = "ILS")

firms <- tibble(
  gvkey = sprintf("D%05d", seq_len(n_firms)),
  loc   = rep(names(countries), times = countries)[seq_len(n_firms)]
) |>
  mutate(
    conm    = paste("DEMO PROPERTY", row_number()),
    curcd   = currency_of[loc],
    sic     = sample(c(6798, 6512, 6513, 6552), n(), replace = TRUE),
    # Spain: mostly small companies under local accounting rules (cost)
    acctstd = if_else(loc == "ESP" & runif(n()) < 0.8, "DS",
                      if_else(runif(n()) < 0.93, "DI", "DS")),
    fyr     = if_else(loc %in% c("GBR", "GGY", "JEY") & runif(n()) < 0.45,
                      sample(c(3, 6, 9), n(), replace = TRUE), 12),
    at_2021 = exp(rnorm(n(), mean = if_else(loc == "ESP", 4.2, 6.5), sd = 1.4)),
    debt    = pmin(pmax(rnorm(n(), 0.42, 0.16), 0), 0.9),
    hit     = if_else(acctstd == "DS", 0.01, 0.12) * rlnorm(n(), 0, 0.5),
    # share of the hit that comes after 2022: lumpy on purpose
    late    = case_when(runif(n()) < 0.35 ~ 1, runif(n()) < 0.15 ~ 0,
                        TRUE ~ rbeta(n(), 2, 2))
  )

panel <- firms |>
  expand_grid(fyear = 2020:2024) |>
  mutate(
    at   = at_2021 * (1 + 0.03 * (fyear - 2021) + rnorm(n(), 0, 0.03)),
    dltt = debt * at * 0.85,
    dlc  = debt * at * 0.15,
    xint = (dlc + dltt) * if_else(fyear >= 2023, 0.035, 0.02),
    operating = at * rnorm(n(), 0.035, 0.01),
    revaluation = case_when(
      fyear <= 2021 ~ at * rnorm(n(), 0.03, 0.02) * (acctstd == "DI"),
      fyear == 2022 ~ -at_2021 * hit * (1 - late) + at * rnorm(n(), 0, 0.01),
      TRUE          ~ -at_2021 * hit * late / 2 + at * rnorm(n(), 0, 0.01)),
    pi   = operating + revaluation - xint,
    ib   = pi * 0.85,
    datadate = as.Date(sprintf("%d-%02d-28", if_else(fyr <= 5, fyear + 1, fyear), fyr))
  ) |>
  # realistic problems: gaps in interest expense, short-term debt and later years
  mutate(xint = if_else(runif(n()) < 0.12, NA_real_, xint),
         dlc  = if_else(runif(n()) < 0.06, NA_real_, dlc)) |>
  filter(!(fyear == 2024 & runif(n()) < 0.07)) |>
  select(gvkey, datadate, fyear, fyr, conm, loc, sic, curcd, acctstd,
         at, dlc, dltt, pi, xint, ib)

# realistic problems: a few duplicated company-years and a currency switch
duplicates <- panel |> slice_sample(n = 25) |> mutate(at = at * 1.001)
panel <- bind_rows(panel, duplicates)
switcher <- panel$gvkey[panel$loc == "SWE"][1]
panel <- panel |> mutate(curcd = if_else(gvkey == switcher & fyear >= 2023, "EUR", curcd))
write_csv(panel, "demo_data/funda.csv")

# prices: last trading days of December 2021 and 2022, some companies with two share classes
price_days <- as.Date(c("2021-12-28", "2021-12-29", "2021-12-30",
                        "2022-12-28", "2022-12-29", "2022-12-30"))
prices <- firms |>
  filter(runif(n()) < 0.94) |>
  mutate(n_issues = if_else(runif(n()) < 0.1, 2L, 1L),
         ret_2022 = pmax(-0.25 - 0.4 * (debt - 0.4) + rnorm(n(), 0, 0.2), -0.95),
         price_2021 = exp(rnorm(n(), 3, 1)),
         split = if_else(runif(n()) < 0.03, 5, 1)) |>
  uncount(n_issues, .id = "issue") |>
  mutate(iid = sprintf("%02dW", issue)) |>
  expand_grid(datadate = price_days) |>
  mutate(year  = as.integer(format(datadate, "%Y")),
         # a split during 2022: raw price drops, the adjustment factor repairs it
         ajexdi = if_else(year == 2021, split, 1),
         prccd = if_else(year == 2021, price_2021,
                         price_2021 / split * (1 + ret_2022)) * (1 + rnorm(n(), 0, 0.005)),
         cshtrd = round(rlnorm(n(), 9, 1) / issue^3),
         curcdd = currency_of[loc]) |>
  select(gvkey, iid, datadate, prccd, ajexdi, cshtrd, curcdd)
write_csv(prices, "demo_data/prices.csv")
cat("Demo files written:", nrow(panel), "company-years,", nrow(prices), "price rows\n")

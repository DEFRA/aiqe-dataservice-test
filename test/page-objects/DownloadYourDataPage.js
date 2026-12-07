import { $ } from '@wdio/globals'

class DownloadYourDataPage {
  get getDownloadYourDataHeading() {
    return $("h1[class*='govuk-heading-l']")
  }

  get getDownloadYourDataPageContent() {
    return $("main[class*='govuk-main-wrapper app-main-wrapper']")
  }

  get getFileFormatDropDownLink() {
    return $("span[class*='govuk-details__summary-text']")
  }

  get getFileFormatInformation() {
    return $("div[class*='govuk-details__text']")
  }

  get getH3HeadingStyles() {
    return $("h3[class*='govuk-heading-s']")
  }

  get getNearRealTimeDataTab() {
    return $("a[href*='#tab-nearrealtime']")
  }

  get getSubTitlesStyles() {
    return $("h2[class*='govuk-heading-m']")
  }

  get getParagraphStyles() {
    return $("p[class*='govuk-body govuk-!-margin-bottom-5']")
  }

  get getNumberOfStationsAvailable() {
    return $(
      "div[class*='govuk-inset-text govuk-!-margin-top-1 govuk-!-margin-bottom-3 insettextgreen']"
    )
  }

  get getNoStationsAvailable() {
    return $(
      "div[class*='govuk-inset-text govuk-!-margin-top-1 govuk-!-margin-bottom-3 insettextorange"
    )
  }

  get getDownloadHourlyDataButton() {
    return $("a[id*='download-link']")
  }

  get getDownloadAURNDataButton() {
    return $(
      "a[aria-label*='Download hourly data for Automatic Urban and Rural Network (AURN)']"
    )
  }

  get getSaveYourSearchTitle() {
    return $("h3[class*='govuk-heading-s']")
  }

  get getSaveYourSearchLink() {
    return $("a[rel*='noopener noreferrer']")
  }

  get getRequestDataLink() {
    return $$("a[href*='/emailrequest']")[0]
  }

  get getOtherDataRequestDataLink() {
    return $("a[class*='email-request-nonaurn govuk-link']")
  }

  get getDownloadProgress() {
    return $("div[class*='govuk-notification-banner__header']")
  }

  // other data from defra tab elements
  get getOtherDataFromDefraTab() {
    return $("a[href*='#tab-other']")
  }

  get getDownloadDataButton() {
    return $("a[aria-label*='Download data for UKEAP - Rural NO2 Network']")
  }

  get getDownloadUKEAPRuralNO2NetworkButton() {
    return $("a[aria-label*='Download data for UKEAP - Rural NO2 Network']")
  }

  get getAURNAvailableStationsTag() {
    return $(
      "div[class*='govuk-inset-text govuk-!-margin-top-1 govuk-!-margin-bottom-3 insettextgreen']"
    )
  }

  get getNoNAURNAvailableStationsTag() {
    return $$(
      "div[class*='govuk-inset-text govuk-!-margin-top-1 govuk-!-margin-bottom-3 insettextgreen']"
    )[1]
  }

  get get0StationsAvailableTag() {
    return $(
      "div[class*='govuk-inset-text govuk-!-margin-top-1 govuk-!-margin-bottom-3 insettextorange']"
    )
  }

  get getDownloadUKEAPAcidGasAerosolNetworkButton() {
    return $(
      "a[aria-label*='Download data for UKEAP - Acid Gas & Aerosol Network']"
    )
  }

  get getDownloadUKEAPPrecipNetworkButton() {
    return $("a[aria-label*='Download data for UKEAP - Precip-Net']")
  }

  get getDownloadUKEAPNationalAmmoniaMonitoringNetworkButton() {
    return $(
      "a[aria-label*='Download data for UKEAP - National Ammonia Monitoring Network']"
    )
  }

  get getDownloadUKEAPNonAutomaticHydrocarbonNetworkMonitoringNetworkButton() {
    return $(
      "a[aria-label*='Download data for Non-Automatic Hydrocarbon Network']"
    )
  }

  get getDownloadPAHAndersenNetworkMonitoringNetworkButton() {
    return $("a[aria-label*='Download data for PAH Andersen']")
  }

  get getDownloadPAHDepositionNetworkMonitoringNetworkButton() {
    return $("a[aria-label*='Download data for PAH Deposition']")
  }

  get getDownloadPAHSolidAndVapourNetworkMonitoringNetworkButton() {
    return $("a[aria-label*='Download data for PAH Digitel (solid+vapour)']")
  }

  get getDownloadPAHSolidPhaseNetworkMonitoringNetworkButton() {
    return $("a[aria-label*='Download data for PAH Digitel (solid phase)']")
  }

  get getDownloadAutomaticHydrocarbonNetworkMonitoringNetworkButton() {
    return $(
      "a[aria-label*='Download hourly data for Automatic Hydrocarbon Network']"
    )
  }

  get getDownloadLastSevenDaysHourlyData() {
    return $("a[aria-label*=' Download hourly average data for ']")
  }

  get getDownloadAutomaticHydrocarbonNetworkMonitoringNetworkButtonOnRequestPage() {
    return $("a[data-network-name*='Automatic Hydrocarbon Network']")
  }

  get getDownloadBlackCarbonNetworkButton() {
    return $("a[aria-label*='Download data for Black Carbon Network']")
  }

  get getDownloadBlackSmokeAndSO2NetworkButton() {
    return $("a[aria-label*='Download data for Black Smoke & SO2']")
  }

  get getDownloadMARGANetworkButton() {
    return $("a[aria-label*='Download data for UKEAP: MARGA network']")
  }

  get getDownloadRuralMercuryNetworkButton() {
    return $("a[aria-label*='Download data for UKEAP: Rural Mercury network']")
  }
}

// module.exports=new StartNowPage()
export default new DownloadYourDataPage()

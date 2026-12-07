/* eslint-disable wdio/no-pause */
/* global before, after */
import {
  initialiseAccessibilityChecking,
  analyseAccessibility,
  generateAccessibilityReports,
  generateAccessibilityReportIndex,
  stopAccessibilityChecking
} from '../../../accessibility-checking.js'
import startNowPage from '../../page-objects/startnowpage.js'
import cookieBanner from '../../page-objects/cookiesBanner.js'
import footer from '../../page-objects/footer.js'
import searchPage from '../../page-objects/searchPage.js'
import locationMonitoringStationListPage from '../../page-objects/locationMonitoringStationListPage.js'
import monitoringStationPage from '../../page-objects/monitoringStationPage.js'
import hubPage from '../../page-objects/hubPage.js'
import disambigurationPage from '../../page-objects/disambigurationPage.js'
import customselectionPage from '../../page-objects/customSelectionsPage.js'
import addPollutantPage from '../../page-objects/addPollutantPage.js'
import requestDataPage from '../../page-objects/requestDataPage.js'
import common from '../../page-objects/common.js'
import addYearPage from '../../page-objects/addYearPage.js'
import addLocationPage from '../../page-objects/addLocationPage.js'
import DownloadYourDataPage from '../../page-objects/DownloadYourDataPage.js'

/**
 * Helper function to wait for page to be fully loaded
 */
async function waitForPageLoad() {
  await browser.waitUntil(
    async () => {
      const readyState = await browser.execute(() => document.readyState)
      return readyState === 'complete'
    },
    {
      timeout: 10000,
      timeoutMsg: 'Page did not load completely'
    }
  )
}

/**
 * Dismisses the cookie banner (reject + hide) if it is displayed, so it does
 * not overlay the page during the accessibility scan. Safe to call on any page.
 */
async function dismissCookieBanner() {
  if (await cookieBanner.getCookieBanner.isDisplayed()) {
    await cookieBanner.getRejectCookiesButton.click()
    await cookieBanner.getHideCookiesButtonAfterReject.click()
  }
}

describe('Accessibility Testing', () => {
  before(async () => {
    await initialiseAccessibilityChecking()
  })
  // home page
  it('should test home page accessibility', async () => {
    await browser.url('')
    await waitForPageLoad()
    await dismissCookieBanner()
    await analyseAccessibility('')
  })
  // footer pages
  it('should test privacy page accessibility', async () => {
    await browser.url('')
    await waitForPageLoad()
    await dismissCookieBanner()
    await footer.getPrivacyFooterLink.click()
    await waitForPageLoad()
    await analyseAccessibility('')
  })

  it('should test cookies page accessibility', async () => {
    await browser.url('')
    await waitForPageLoad()
    await dismissCookieBanner()
    await footer.getCookiesFooterLink.click()
    await waitForPageLoad()
    await analyseAccessibility('')
  })

  it('should test Accessibility Statement page accessibility', async () => {
    await browser.url('')
    await waitForPageLoad()
    await dismissCookieBanner()
    await footer.getAccessibilityStatementFooterLink.click()
    await waitForPageLoad()
    await analyseAccessibility('')
  })
  // hub page
  it('should test hub page accessibility', async () => {
    await browser.url('')
    await waitForPageLoad()
    await dismissCookieBanner()
    await startNowPage.getStartNowBtn.click()
    await waitForPageLoad()
    await analyseAccessibility('')
  })
  // search by location journey
  it('should test search page accessibility', async () => {
    await browser.url('')
    await waitForPageLoad()
    await dismissCookieBanner()
    await startNowPage.getStartNowBtn.click()
    await waitForPageLoad()
    await hubPage.getFindMonitoringStationsByLocation.click()
    await waitForPageLoad()
    await analyseAccessibility('')
  })

  it('should test disambiguration page accessibility', async () => {
    await browser.url('')
    await waitForPageLoad()
    await dismissCookieBanner()
    await startNowPage.getStartNowBtn.click()
    await waitForPageLoad()
    await hubPage.getFindMonitoringStationsByLocation.click()
    await waitForPageLoad()
    await searchPage.setsearch('London')
    await searchPage.milesOptionClick('5 miles')
    await searchPage.continueBtnClick()
    await waitForPageLoad()
    await analyseAccessibility('')
  })

  it('should test monitoring station list page accessibility', async () => {
    await browser.url('')
    await waitForPageLoad()
    await dismissCookieBanner()
    await startNowPage.getStartNowBtn.click()
    await waitForPageLoad()
    await hubPage.getFindMonitoringStationsByLocation.click()
    await waitForPageLoad()
    await searchPage.setsearch('London')
    await searchPage.milesOptionClick('5 miles')
    await searchPage.continueBtnClick()
    await waitForPageLoad()
    await disambigurationPage.locationLinkClick('City of London')
    await waitForPageLoad()
    await analyseAccessibility('')
  })

  it('should test monitoring station page accessibility', async () => {
    await browser.url('')
    await waitForPageLoad()
    await dismissCookieBanner()
    await startNowPage.getStartNowBtn.click()
    await waitForPageLoad()
    await hubPage.getFindMonitoringStationsByLocation.click()
    await waitForPageLoad()
    await searchPage.setsearch('London')
    await searchPage.milesOptionClick('5 miles')
    await searchPage.continueBtnClick()
    await waitForPageLoad()
    await disambigurationPage.locationLinkClick('City of London')
    await waitForPageLoad()
    await locationMonitoringStationListPage
      .getMonitoringStationLink('London Bloomsbury')
      .click()
    await waitForPageLoad()
    await analyseAccessibility('')
  })
  // graphs
  it('should test graphs page accessibility', async () => {
    await browser.url('')
    await waitForPageLoad()
    await dismissCookieBanner()
    await startNowPage.getStartNowBtn.click()
    await waitForPageLoad()
    await hubPage.getFindMonitoringStationsByLocation.click()
    await waitForPageLoad()
    await searchPage.setsearch('London')
    await searchPage.milesOptionClick('5 miles')
    await searchPage.continueBtnClick()
    await waitForPageLoad()
    await disambigurationPage.locationLinkClick('City of London')
    await waitForPageLoad()
    await locationMonitoringStationListPage
      .getMonitoringStationLink('London Bloomsbury')
      .click()
    await waitForPageLoad()
    await monitoringStationPage.getGraphButton.click()
    await waitForPageLoad()
    await analyseAccessibility('')
  })
  // maps
  it('should test maps page accessibility', async () => {
    await browser.url('')
    await waitForPageLoad()
    await dismissCookieBanner()
    await startNowPage.getStartNowBtn.click()
    await waitForPageLoad()
    await hubPage.getFindMonitoringStationsByLocation.click()
    await waitForPageLoad()
    await searchPage.setsearch('London')
    await searchPage.milesOptionClick('5 miles')
    await searchPage.continueBtnClick()
    await waitForPageLoad()
    await disambigurationPage.locationLinkClick('City of London')
    await waitForPageLoad()
    await locationMonitoringStationListPage
      .getMonitoringStationLink('London Bloomsbury')
      .click()
    await waitForPageLoad()
    await monitoringStationPage.getViewMapOfNearbyMonitoringStationsLink.click()
    await waitForPageLoad()
    await analyseAccessibility('')
  })

  // create a custom data set journey
  it('should test custom selections page accessibility', async () => {
    await browser.url('')
    await waitForPageLoad()
    await dismissCookieBanner()
    await startNowPage.getStartNowBtn.click()
    await waitForPageLoad()
    await hubPage.getCreateCustomDataSet.click()
    await waitForPageLoad()
    await analyseAccessibility('')
  })

  it('should test add pollutant page accessibility', async () => {
    await browser.url('')
    await waitForPageLoad()
    await dismissCookieBanner()
    await startNowPage.getStartNowBtn.click()
    await waitForPageLoad()
    await hubPage.getCreateCustomDataSet.click()
    await waitForPageLoad()
    await customselectionPage.getAddPollutantLink.click()
    await waitForPageLoad()
    await analyseAccessibility('')
  })

  it('should test add location page accessibility', async () => {
    await browser.url('')
    await waitForPageLoad()
    await dismissCookieBanner()
    await startNowPage.getStartNowBtn.click()
    await waitForPageLoad()
    await hubPage.getCreateCustomDataSet.click()
    await waitForPageLoad()
    await customselectionPage.getAddPollutantLink.click()
    await waitForPageLoad()
    await addPollutantPage.getAddPollutantOption.click()
    await addPollutantPage.addPollutant('sulphur dioxide')
    await common.continueButton.click()
    await waitForPageLoad()
    await customselectionPage.getAddChangeLocationLink.click()
    await waitForPageLoad()
    await analyseAccessibility('')
  })

  it('should test add year page accessibility', async () => {
    await browser.url('')
    await waitForPageLoad()
    await dismissCookieBanner()
    await startNowPage.getStartNowBtn.click()
    await waitForPageLoad()
    await hubPage.getCreateCustomDataSet.click()
    await waitForPageLoad()
    await customselectionPage.getAddPollutantLink.click()
    await waitForPageLoad()
    await addPollutantPage.getAddPollutantOption.click()
    await addPollutantPage.addPollutant('sulphur dioxide')
    await common.continueButton.click()
    await waitForPageLoad()
    await customselectionPage.getAddChangeYearLink.click()
    await waitForPageLoad()
    await analyseAccessibility('')
  })

  it('should test download your data page accessibility', async () => {
    await browser.url('')
    await waitForPageLoad()
    await dismissCookieBanner()
    await startNowPage.getStartNowBtn.click()
    await waitForPageLoad()
    await hubPage.getCreateCustomDataSet.click()
    await waitForPageLoad()
    await customselectionPage.getAddPollutantLink.click()
    await waitForPageLoad()
    await addPollutantPage.getAddPollutantOption.click()
    await addPollutantPage.addPollutant('sulphur dioxide')
    await common.continueButton.click()
    await waitForPageLoad()
    await customselectionPage.getAddChangeYearLink.click()
    await waitForPageLoad()
    await addYearPage.getYearToDateOption.click()
    await addYearPage.continueButton.click()
    await waitForPageLoad()
    await customselectionPage.getAddChangeLocationLink.click()
    await waitForPageLoad()
    await addLocationPage.getCountriesOption.click()
    await addLocationPage.getEnglandOption.click()
    await addLocationPage.getLocationContinueButton.click()
    await customselectionPage.getContinueButton.click()
    await waitForPageLoad()
    await analyseAccessibility('')
  })

  it('should test request your data pages accessibility', async () => {
    await browser.url('')
    await waitForPageLoad()
    await dismissCookieBanner()
    await startNowPage.getStartNowBtn.click()
    await waitForPageLoad()
    await hubPage.getCreateCustomDataSet.click()
    await waitForPageLoad()
    await customselectionPage.getAddPollutantLink.click()
    await waitForPageLoad()
    await addPollutantPage.getAddPollutantOption.click()
    await addPollutantPage.addPollutant('sulphur dioxide')
    await common.continueButton.click()
    await waitForPageLoad()
    await customselectionPage.getAddChangeYearLink.click()
    await waitForPageLoad()
    await addYearPage.getRangeOfYearsRadio.click()
    await addYearPage.getRangeOfYearsStartYearInput.setValue('2018')
    await addYearPage.getRangeOfYearsEndYearInput.setValue('2020')
    await addYearPage.continueButton.click()
    await waitForPageLoad()
    await customselectionPage.getAddChangeLocationLink.click()
    await waitForPageLoad()
    await addLocationPage.getCountriesOption.click()
    await addLocationPage.getEnglandOption.click()
    await addLocationPage.getLocationContinueButton.click()
    await customselectionPage.getContinueButton.click()
    await waitForPageLoad()
    await analyseAccessibility('')
    await DownloadYourDataPage.getRequestDataLink.click()
    await waitForPageLoad()
    await analyseAccessibility('')
    await requestDataPage.getEmailInput.setValue('test@example.com')
    await requestDataPage.getRequestDataContinueButton.click()
    await waitForPageLoad()
    await analyseAccessibility('')
  })

  it('AQD-1828, Update page titles to match H1 headings Data Selector journey', async () => {
    await browser.url('')
    await waitForPageLoad()
    await dismissCookieBanner()
    await startNowPage.getStartNowBtn.click()
    await hubPage.getCreateCustomDataSet.click()
    const CreateCustomDataSetpageTitle = await browser.getTitle()
    const expectedCreateCustomDataSetpageTitle =
      'Create a custom dataset | Get air pollution data - GOV.UK'
    expect(CreateCustomDataSetpageTitle).toEqual(
      expectedCreateCustomDataSetpageTitle
    )

    await customselectionPage.getAddPollutantLink.click()
    const AddPollutantPageTitle = await browser.getTitle()
    const expectedAddPollutantPageTitle =
      'Add pollutant(s) | Get air pollution data - GOV.UK'
    expect(AddPollutantPageTitle).toEqual(expectedAddPollutantPageTitle)
    await addPollutantPage.getAddPollutantOption.click()
    await addPollutantPage.addPollutant('sulphur dioxide')
    await common.continueButton.click()

    await customselectionPage.getAddChangeYearLink.click()
    const AddYearPageTitle = await browser.getTitle()
    const expectedAddYearPageTitle =
      'Add time period | Get air pollution data - GOV.UK'
    expect(AddYearPageTitle).toEqual(expectedAddYearPageTitle)
    await addYearPage.getYearToDateOption.click()
    await addYearPage.continueButton.click()

    await customselectionPage.getAddChangeLocationLink.click()
    const AddLocationPageTitle = await browser.getTitle()
    const expectedAddLocationPageTitle =
      'Add location(s) | Get air pollution data - GOV.UK'
    expect(AddLocationPageTitle).toEqual(expectedAddLocationPageTitle)
  })

  after(async () => {
    await generateAccessibilityReports('accessibility-tests')
    generateAccessibilityReportIndex()
    await stopAccessibilityChecking()
  })
})

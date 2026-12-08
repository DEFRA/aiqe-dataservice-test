import startNowPage from '../../page-objects/startnowpage.js'
// import cookieBanner from '~/test/page-objects/citizens/cookieBanner.js'
import { browser, expect } from '@wdio/globals'
// import fs from 'node:fs'
// import createLogger from 'helpers/logger'
import common from '../../page-objects/common.js'
import hubPage from '../../page-objects/hubPage.js'
import customselectionPage from '../../page-objects/customSelectionsPage.js'
import addPollutantPage from '../../page-objects/addPollutantPage.js'

describe('view data sources validation', function () {
  // Must be set at suite level: WebdriverIO reads the test timeout before the
  // test body runs, so this.timeout() inside an it() does not extend it and
  // the long pollutant loops still fail at the 300000ms mocha default
  this.timeout(900000)
  it('Display applicable Data Sources for AURN Network pollutants and other networks on create a custom dataset page - AQD-833,AQD-1194', async () => {
    await browser.url('')
    await browser.maximizeWindow()
    await startNowPage.startNowBtnClick()
    await hubPage.getCreateCustomDataSet.click()

    const pollutantsToCheck = [
      'Nitric oxide',
      'Nitrogen oxides as nitrogen dioxide',
      'Ozone',
      'Carbon monoxide',
      'Particulate matter (PM10)',
      'Fine particulate matter (PM2.5)'
    ]
    for (const pollutant of pollutantsToCheck) {
      await customselectionPage.getClearSelectionsLink.click()
      await customselectionPage.getAddPollutantLink.click()
      await addPollutantPage.getAddPollutantOption.click()
      await addPollutantPage.addPollutant(pollutant)
      await common.continueButton.click()
      const dataSource1 =
        await customselectionPage.getDataSourcesValue.getText()
      const expectedDataSource1 = `Near real-time data from Defra
Automatic Urban and Rural Network (AURN)`
      await expect(dataSource1).toMatch(expectedDataSource1)
    }
  })

  it('AQD-1194, Display applicable Data Sources for AURN and UKEAP: Rural NO2 Network (Rural NO2) Network on create a custom dataset page', async () => {
    const pollutantsToCheck = ['Nitrogen dioxide']
    for (const pollutant of pollutantsToCheck) {
      await customselectionPage.getClearSelectionsLink.click()
      await customselectionPage.getAddPollutantLink.click()
      await addPollutantPage.getAddPollutantOption.click()
      await addPollutantPage.addPollutant(pollutant)
      await common.continueButton.click()
      await common.legalWait()
      const dataSource1 =
        await customselectionPage.getDataSourcesValue.getText()
      const expectedDataSource1 = `Near real-time data from Defra
Automatic Urban and Rural Network (AURN)
Other data from Defra
UKEAP - Rural NO2 Network`
      await expect(dataSource1).toMatch(expectedDataSource1)
    }
  })

  it('data source for Automatic Urban and Rural Network (AURN) and UKEAP - Acid Gas & Aerosol Network on create a custom dataset page', async () => {
    const pollutantsToCheck = ['sulphur dioxide']
    for (const pollutant of pollutantsToCheck) {
      await customselectionPage.getClearSelectionsLink.click()
      await customselectionPage.getAddPollutantLink.click()
      await addPollutantPage.getAddPollutantOption.click()
      await addPollutantPage.addPollutant(pollutant)
      await common.continueButton.click()
      const dataSource1 =
        await customselectionPage.getDataSourcesValue.getText()
      const expectedDataSource1 = `Near real-time data from Defra
Automatic Urban and Rural Network (AURN)
Other data from Defra
UKEAP - Acid Gas & Aerosol Network`
      await expect(dataSource1).toMatch(expectedDataSource1)
    }
  })

  it('Display applicable Data Sources for AURN Network, UKEAP - Rural NO2 Network and UKEAP - Acid Gas & Aerosol Network', async () => {
    await customselectionPage.getClearSelectionsLink.click()
    await customselectionPage.getAddPollutantLink.click()
    await addPollutantPage.getAddGroupOfPollutantsOption.click()
    await addPollutantPage.getAQSROptionTitle.click()
    await common.continueButton.click()
    const AQSRdataSource =
      await customselectionPage.getDataSourcesValue.getText()
    const expectedAQSRDataSource = `Near real-time data from Defra
Automatic Urban and Rural Network (AURN)
Other data from Defra
UKEAP - Rural NO2 Network
UKEAP - Acid Gas & Aerosol Network
Black Smoke & SO2
UKEAP: MARGA network`
    await expect(AQSRdataSource).toEqual(expectedAQSRDataSource)

    await customselectionPage.getClearSelectionsLink.click()
    await customselectionPage.getAddPollutantLink.click()
    await addPollutantPage.getAddGroupOfPollutantsOption.click()
    await addPollutantPage.getDAQIOptionTitle.click()
    await common.continueButton.click()
    const DAQIRdataSource =
      await customselectionPage.getDataSourcesValue.getText()
    const expectedDAQIDataSource = `Near real-time data from Defra
Automatic Urban and Rural Network (AURN)
Other data from Defra
UKEAP - Rural NO2 Network
UKEAP - Acid Gas & Aerosol Network
Black Smoke & SO2
UKEAP: MARGA network`
    await expect(DAQIRdataSource).toEqual(expectedDAQIDataSource)
  })

  it('link checks', async () => {
    await customselectionPage.getClearSelectionsLink.click()
    await customselectionPage.getAddPollutantLink.click()
    await addPollutantPage.getAddPollutantOption.click()
    await addPollutantPage.addPollutant('Nitrogen dioxide')
    await common.continueButton.click()

    await customselectionPage.getViewDataSourcesLink.click()
    const url1 = await browser.getUrl()
    await expect(url1).toContain(
      'https://www.gov.uk/government/collections/how-air-pollution-is-monitored-in-the-uk'
    )
    await browser.back()
    const url2 = await browser.getUrl()
    await expect(url2).toContain('customdataset')

    await customselectionPage.getClearSelectionsLink.click()
    await customselectionPage.getAddPollutantLink.click()
    await addPollutantPage.getAddPollutantOption.click()
    await addPollutantPage.addPollutant('Ozone')
    await common.continueButton.click()

    await customselectionPage.getViewDataSourcesLink.click()
    const url3 = await browser.getUrl()
    await expect(url3).toContain(
      'https://www.gov.uk/government/collections/how-air-pollution-is-monitored-in-the-uk'
    )
    await browser.back()
    const url4 = await browser.getUrl()
    await expect(url4).toContain('customdataset')

    await customselectionPage.getClearSelectionsLink.click()
    await customselectionPage.getAddPollutantLink.click()
    await addPollutantPage.getAddGroupOfPollutantsOption.click()
    await addPollutantPage.getDAQIOptionTitle.click()
    await common.continueButton.click()

    await customselectionPage.getViewDataSourcesLink.click()
    const url5 = await browser.getUrl()
    await expect(url5).toContain(
      'https://www.gov.uk/government/collections/how-air-pollution-is-monitored-in-the-uk'
    )
    await browser.back()
    const url6 = await browser.getUrl()
    await expect(url6).toContain('customdataset')

    await customselectionPage.getClearSelectionsLink.click()
    await customselectionPage.getAddPollutantLink.click()
    await addPollutantPage.getAddGroupOfPollutantsOption.click()
    await addPollutantPage.getAQSROptionTitle.click()
    await common.continueButton.click()

    await customselectionPage.getViewDataSourcesLink.click()
    const url7 = await browser.getUrl()
    await expect(url7).toContain(
      'https://www.gov.uk/government/collections/how-air-pollution-is-monitored-in-the-uk'
    )
    await browser.back()
    const url8 = await browser.getUrl()
    await expect(url8).toContain('customdataset')
  })

  it('add polltants for UKEAP - Precip-Net and Display applicable Data Sources AQD-1373', async () => {
    await browser.url('')
    await browser.maximizeWindow()
    await startNowPage.startNowBtnClick()
    await hubPage.getCreateCustomDataSet.click()

    const PrecipNetpollutantsToCheck = [
      'Calcium in precipitation',
      'Chloride in precipitation',
      'Potassium in precipitation',
      'Magnesium in precipitation',
      'Sodium in precipitation',
      'Phosphate as P in precipitation',
      'Nitrate as N in precipitation',
      'Ammonium as N in precipitation',
      'Sulphate as S in precipitation',
      'Non-marine sulphate as S in precipitation',
      'Acidity in precipitation',
      'Conductivity',
      'pH in precipitation',
      'Rainfall'
      // 'Sulphur dioxide as S',
      // 'Strong acid in precipitation'
    ]
    for (const pollutant of PrecipNetpollutantsToCheck) {
      await customselectionPage.getClearSelectionsLink.click()
      await customselectionPage.getAddPollutantLink.click()
      await addPollutantPage.getAddPollutantOption.click()
      await addPollutantPage.addPollutant(pollutant)
      await common.continueButton.click()
      const dataSource1 =
        await customselectionPage.getDataSourcesValue.getText()
      const expectedDataSource1 = `Other data from Defra
UKEAP - Precip-Net`
      await expect(dataSource1).toMatch(expectedDataSource1)
    }
  })

  it('add UKEAP: National Ammonia Monitoring Network and Display applicable Data Sources AQD-1382', async () => {
    await browser.url('')
    await browser.deleteCookies()
    await browser.maximizeWindow()
    await startNowPage.startNowBtnClick()
    await hubPage.getCreateCustomDataSet.click()

    const NationalAmmoniaPollutantsToCheck = [
      'Particulate ammonium (NH4)',
      'gaseous ammonia (active)',
      'gaseous ammonia (passive)',
      'gaseous ammonia (diffusion tube)'
    ]
    for (const pollutant of NationalAmmoniaPollutantsToCheck) {
      await customselectionPage.getClearSelectionsLink.click()
      await customselectionPage.getAddPollutantLink.click()
      await addPollutantPage.getAddPollutantOption.click()
      await addPollutantPage.addPollutant(pollutant)
      await common.continueButton.click()
      const dataSource = await customselectionPage.getDataSourcesValue.getText()
      const expectedDataSource = `UKEAP - National Ammonia Monitoring Network`
      await expect(dataSource).toMatch(expectedDataSource)
    }
  })

  it('add polltants for Non-Automatic Hydrocarbon Network and Display applicable Data Sources AQD-1385', async () => {
    await browser.url('')
    await browser.deleteCookies()
    await browser.maximizeWindow()
    await startNowPage.startNowBtnClick()
    await hubPage.getCreateCustomDataSet.click()

    const NonAutomaticHydrocarbonNetworkPollutantsToCheck = ['Benzene (C6H6)']
    for (const pollutant of NonAutomaticHydrocarbonNetworkPollutantsToCheck) {
      await customselectionPage.getClearSelectionsLink.click()
      await customselectionPage.getAddPollutantLink.click()
      await addPollutantPage.getAddPollutantOption.click()
      await addPollutantPage.addPollutant(pollutant)
      await common.continueButton.click()
      const dataSource = await customselectionPage.getDataSourcesValue.getText()
      const expectedDataSource = `Non-Automatic Hydrocarbon Network`
      await expect(dataSource).toMatch(expectedDataSource)
    }
  })

  it('add polltants for PAH Andersen Network and PAH Deposition and Display applicable Data Sources AQD-1426,AQD-1430', async function () {
    this.timeout(900000) // 5 minutes - large pollutant list (42 items)
    await browser.url('')
    await browser.deleteCookies()
    await browser.maximizeWindow()
    await startNowPage.startNowBtnClick()
    await hubPage.getCreateCustomDataSet.click()

    const PAHAndersenToCheck = [
      'Dibenzo(ah)anthracene (DBAhA)',
      'Dibenzo(ac)anthracene (DBAcA)',
      'Benzo(k)fluoranthene (BkF)',
      'Benzo(j)fluoranthene (BjF)',
      'Benzo(b)fluoranthene (BbF)',
      'Benzo(a)pyrene (BaP)',
      'Benzo(a)anthracene (BaA)',
      'Benzo(b+j)fluoranthene (B(b+j)F)',
      'Benzo(k)fluoranthene (BkF)',
      'Indeno(1,2,3-cd)pyrene (IP)',
      'Dibenzo(ah+ac)anthracene (DBA(ah+ac)A)',
      '1-Methyl anthracene (1-MeA)',
      '1-Methyl Naphthalene (1-MeNAPH)',
      '1-Methyl phenanthrene (1-MePHE)',
      '2-Methyl anthracene (2-MeA)',
      '2-Methyl Naphthalene (2-MeNAPH)',
      '2-Methyl phenanthrene (2-MePHE)',
      '4.5-Methylene phenanthrene (METH-PHE)',
      '5-Methyl Chrysene (5-MeCHR)',
      '9-Methyl anthracene (9-MeA)',
      'Acenaphthene (ACE)',
      'Acenaphthylene (ACY)',
      'Anthanthrene (ANTHT)',
      'Anthracene (ANT)',
      'Benzo(b)naphtho (2,1-d)thiophene',
      'Benzo(c)phenanthrene (BCP)',
      'Benzo(e)pyrene (BeP)',
      'Benzo(ghi)perylene (BghiP)',
      'Biphenyl (BP)',
      'Cholanthrene (CHOL)',
      'Chrysene (CHR)',
      'Coronene (COR)',
      'Cyclopenta(c,d)pyrene (CPP)',
      'Dibenzo(al)pyrene (DBalP)',
      'Dibenzo(ae)pyrene (DBaeP)',
      'Dibenzo(ai)pyrene (DBaiP)',
      'Dibenzo(ah)pyrene (DBAhP)',
      'Fluoranthene (FLA)',
      'Fluorene (FLU)',
      'Perylene (PER)',
      'Phenanthrene (PHE)',
      'Pyrene (PYR)',
      'Retene (RET)'
    ]
    for (const pollutant of PAHAndersenToCheck) {
      await customselectionPage.getClearSelectionsLink.click()
      await customselectionPage.getAddPollutantLink.click()
      await addPollutantPage.getAddPollutantOption.click()
      await addPollutantPage.addPollutant(pollutant)
      await common.continueButton.click()
      const dataSource = await customselectionPage.getDataSourcesValue.getText()
      const expectedDataSource = `PAH Andersen
PAH Deposition`
      await expect(dataSource).toMatch(expectedDataSource)
    }
  })

  it('add polltants for PAH Digitel (solid+vapour) and PAH Digitel (solid phase) , Display applicable Data Sources AQD-1515, AQD-1518', async function () {
    const pollutantsToCheck = [
      'Benzo(a)pyrene (BaP)',
      'Benzo(b+j)fluoranthene (B(b+j)F)',
      'Benzo(a)anthracene (BaA)',
      'Benzo(b)fluoranthene (BbF)',
      'Benzo(j)fluoranthene (BjF)',
      'Benzo(k)fluoranthene (BkF)',
      'Indeno(1,2,3-cd)pyrene (IP)',
      'Dibenzo(ac)anthracene (DBAcA)',
      'Dibenzo(ah)anthracene (DBAhA)',
      'Dibenzo(ah+ac)anthracene (DBA(ah+ac)A)',
      '5-Methyl Chrysene (5-MeCHR)',
      'Anthanthrene (ANTHT)',
      'Anthracene (ANT)',
      'Benzo(b)naphtho (2,1-d)thiophene(BNT)',
      'Benzo(c)phenanthrene (BCP)',
      'Benzo(e)pyrene (BeP)',
      'Benzo(ghi)perylene (BghiP)',
      'Cholanthrene (CHOL)',
      'Chrysene (CHR)',
      'Coronene (COR)',
      'Cyclopenta(c,d)pyrene (CPP)',
      'Dibenzo(al)pyrene (DBalP)',
      'Dibenzo(ae)pyrene (DBaeP)',
      'Dibenzo(ai)pyrene (DBaiP)',
      'Dibenzo(ah)pyrene (DBAhP)',
      'Fluoranthene (FLA)',
      'Perylene (PER)',
      'Phenanthrene (PHE)',
      'Pyrene (PYR)',
      'Retene (RET)'
    ]
    this.timeout(900000) // 5 minutes - large pollutant list (42 items)
    await browser.url('')
    await browser.deleteCookies()
    await browser.maximizeWindow()
    await startNowPage.startNowBtnClick()
    await hubPage.getCreateCustomDataSet.click()
    for (const pollutant of pollutantsToCheck) {
      await customselectionPage.getClearSelectionsLink.click()
      await customselectionPage.getAddPollutantLink.click()
      await addPollutantPage.getAddPollutantOption.click()
      await addPollutantPage.addPollutant(pollutant)
      await common.continueButton.click()
      const expectedDataSource = `Other data from Defra
PAH Andersen
PAH Deposition
PAH Digitel (solid phase)
PAH Digitel (solid+vapour)`

      // Waits for the data sources to show, rather than a fixed 5s pause for
      // every pollutant - 30 fixed pauses add 2.5 minutes
      await expect(customselectionPage.getDataSourcesValue).toHaveText(
        expect.stringContaining(expectedDataSource)
      )
    }
  })

  it('add polltants for only PAH Digitel (solid+vapour) not PAH Digitel (solid phase) , Display applicable Data Sources AQD-1515', async function () {
    const pollutantsToCheck = [
      '1-Methyl anthracene (1-MeA)',
      '1-Methyl Naphthalene (1-MeNAPH)',
      '1-Methyl phenanthrene (1-MePHE)',
      '2-Methyl anthracene (2-MeA)',
      '2-Methyl Naphthalene (2-MeNAPH)',
      '2-Methyl phenanthrene (2-MePHE)',
      '4.5-Methylene phenanthrene (METH-PHE)',
      '9-Methyl anthracene (9-MeA)',
      'Acenaphthene (ACE)',
      'Acenaphthylene (ACY)',
      'Biphenyl (BP)',
      'Fluorene (FLU)'
    ]
    this.timeout(900000) // 5 minutes - large pollutant list (42 items)
    await browser.url('')
    await browser.deleteCookies()
    await browser.maximizeWindow()
    await startNowPage.startNowBtnClick()
    await hubPage.getCreateCustomDataSet.click()
    for (const pollutant of pollutantsToCheck) {
      await customselectionPage.getClearSelectionsLink.click()
      await customselectionPage.getAddPollutantLink.click()
      await addPollutantPage.getAddPollutantOption.click()
      await addPollutantPage.addPollutant(pollutant)
      await common.continueButton.click()
      const dataSource = await customselectionPage.getDataSourcesValue.getText()
      const expectedDataSource = `Other data from Defra
PAH Andersen
PAH Deposition
PAH Digitel (solid+vapour)`

      await expect(dataSource).toMatch(expectedDataSource)
    }
  })

  it('add polltants for Automatic Hydrocarbon Network , Display applicable Data Sources AQD-1357', async function () {
    const pollutantsToCheck = [
      'methanol(METHANOL)',
      'ethanol(ETHANOL)',
      'Ethane (C2H6)',
      'Ethene (C2H4)',
      'Ethyne (C2H2)',
      'Propane (C3H8)',
      'Propene (C3H6)',
      'Iso-butane (i-C4H10)',
      'N-butane (n-C4H10)',
      '1-butene (C4H8)',
      'iso-butene(I-BUTENE)',
      'Trans-2-butene (t-C4H8)',
      'Cis-2-butene (c-C4H8)',
      '1,3-butadiene (C4H6)',
      'Iso-pentane (i-C5H12)',
      'N-pentane (n-C5H12)',
      '1-pentene (C5H10)',
      'Trans-2-pentene (t-C5H10)',
      'cis-2-pentene (cis-2-PENT)',
      '2-methylpentane (C6H14)',
      '3-methylpentane(3-MP)',
      '2+3-methylpentane(2+3-MP)',
      'Isoprene (C5H8)',
      'cyclopentane(C-PENT)',
      'N-hexane (C6H14)',
      'N-heptane (C7H16)',
      'Iso-octane (i-C8H18)',
      'N-octane (n-C8H18)',
      'n-nonane(N-NONANE)',
      'Benzene (C6H6)',
      'Toluene (C7H8)',
      'Ethylbenzene (C8H10)',
      'm-xylene(M-XYL)',
      'p-xylene(P-XYL)',
      'M+p-xylene (C8H10)',
      'O-xylene (C8H10)',
      '1,2,3-trimethylbenzene (C9H12)',
      '1,2,4-trimethylbenzene (C9H12)',
      '1,3,5-trimethylbenzene (C9H12)',
      'acetaldehyde(ACETALD)',
      'acetone(ACETONE)'
    ]
    this.timeout(900000) // 15 minutes - large pollutant list (41 items)
    await browser.url('')
    await browser.deleteCookies()
    await browser.maximizeWindow()
    await startNowPage.startNowBtnClick()
    await hubPage.getCreateCustomDataSet.click()
    for (const [index, pollutant] of pollutantsToCheck.entries()) {
      const startedAt = Date.now()
      await customselectionPage.getClearSelectionsLink.click()
      await customselectionPage.getAddPollutantLink.click()
      await addPollutantPage.getAddPollutantOption.click()
      await addPollutantPage.addPollutant(pollutant)
      await common.continueButton.click()
      const expectedDataSource = `Near real-time data from Defra
Automatic Hydrocarbon Network`

      // Waits (up to waitforTimeout) for the data sources to show, rather than
      // a fixed pause for every pollutant - 41 fixed pauses add up
      await expect(customselectionPage.getDataSourcesValue).toHaveText(
        expect.stringContaining(expectedDataSource)
      )
      // Progress, so a timeout shows how far it got and which pollutant is slow
      // eslint-disable-next-line no-console
      console.log(
        `[AQD-1357] ${index + 1}/${pollutantsToCheck.length} ${pollutant} - ${((Date.now() - startedAt) / 1000).toFixed(1)}s`
      )
    }
  })

  it('add polltants for Black Smoke & SO2 Network , Display applicable Data Sources AQD-1719', async function () {
    const pollutantToCheck = ['Black smoke(BS)']
    const pollutantsToCheck = ['Sulphur dioxide (SO2)']
    this.timeout(900000) // 15 minutes - large pollutant list (42 items)
    await browser.url('')
    await browser.deleteCookies()
    await browser.maximizeWindow()
    await startNowPage.startNowBtnClick()
    await hubPage.getCreateCustomDataSet.click()
    for (const pollutant of pollutantToCheck) {
      await customselectionPage.getClearSelectionsLink.click()
      await customselectionPage.getAddPollutantLink.click()
      await addPollutantPage.getAddPollutantOption.click()
      await addPollutantPage.addPollutant(pollutant)
      await common.continueButton.click()
      const dataSource = await customselectionPage.getDataSourcesValue.getText()
      const expectedDataSource = `Other data from Defra
Black Smoke & SO2`
      await expect(dataSource).toMatch(expectedDataSource)
    }
    for (const pollutant of pollutantsToCheck) {
      await customselectionPage.getClearSelectionsLink.click()
      await customselectionPage.getAddPollutantLink.click()
      await addPollutantPage.getAddPollutantOption.click()
      await addPollutantPage.addPollutant(pollutant)
      await common.continueButton.click()
      const dataSource2 =
        await customselectionPage.getDataSourcesValue.getText()
      const expectedDataSource2 = `Near real-time data from Defra
Automatic Urban and Rural Network (AURN)
Other data from Defra
UKEAP - Acid Gas & Aerosol Network
Black Smoke & SO2`
      await expect(dataSource2).toMatch(expectedDataSource2)
    }
  })

  it('add polltants for every Network , Display applicable Data Sources AQD-1742', async function () {
    const pollutantsToCheck = [
      'Black smoke(BS)',
      'Sulphur dioxide (SO2)',
      'Isoprene (C5H8)',
      'Dibenzo(ah)pyrene (DBAhP)',
      'Benzene (C6H6)',
      'Particulate ammonium (NH4)',
      'Calcium in precipitation (Ca)',
      'Black Carbon(BC)',
      'Sodium in PM10 (Na)',
      'Elemental mercury (Hg)'
    ]
    this.timeout(900000) // 15 minutes - large pollutant list (42 items)
    await browser.url('')
    await browser.deleteCookies()
    await browser.maximizeWindow()
    await startNowPage.startNowBtnClick()
    await hubPage.getCreateCustomDataSet.click()
    await customselectionPage.getClearSelectionsLink.click()
    for (const pollutant of pollutantsToCheck) {
      await customselectionPage.getAddPollutantLink.click()
      await addPollutantPage.getAddPollutantOption.click()
      await addPollutantPage.addPollutant(pollutant)
      await common.continueButton.click()
    }
    const dataSource = await customselectionPage.getDataSourcesValue.getText()
    const expectedDataSource = `Near real-time data from Defra
Automatic Urban and Rural Network (AURN)
Automatic Hydrocarbon Network
Other data from Defra
UKEAP - Acid Gas & Aerosol Network
UKEAP - Precip-Net
UKEAP - National Ammonia Monitoring Network
Non-Automatic Hydrocarbon Network
PAH Andersen
PAH Deposition
PAH Digitel (solid phase)
PAH Digitel (solid+vapour)
Black Carbon Network
Black Smoke & SO2
UKEAP: MARGA network
UKEAP: Rural Mercury network`

    await expect(dataSource).toBe(expectedDataSource)
  })

  it('add polltants for Black Carbon Network , Display applicable Data Sources AQD-1705', async function () {
    const pollutantsToCheck = ['Black carbon(BC)']
    this.timeout(900000)
    await browser.url('')
    await browser.deleteCookies()
    await browser.maximizeWindow()
    await startNowPage.startNowBtnClick()
    await hubPage.getCreateCustomDataSet.click()
    for (const pollutant of pollutantsToCheck) {
      await customselectionPage.getClearSelectionsLink.click()
      await customselectionPage.getAddPollutantLink.click()
      await addPollutantPage.getAddPollutantOption.click()
      await addPollutantPage.addPollutant(pollutant)
      await common.continueButton.click()
      const dataSource = await customselectionPage.getDataSourcesValue.getText()
      const expectedDataSource = `Other data from Defra
Black Carbon Network`

      await expect(dataSource).toMatch(expectedDataSource)
    }
  })

  it('AQD-1334, add polltants for only Marga Network , Display applicable Data Sources', async function () {
    const pollutantsToCheck = [
      'Calcium in PM10 (Ca)',
      'Chloride in PM10 (Cl)',
      'Potassium in PM10 (K)',
      'Magnesium in PM10 (Mg)',
      'Sodium in PM10 (Na)',
      'Ammonium in PM10 (NH4)',
      'Nitrate in PM10 (NO3)',
      'Sulphate in PM10 (SO4)',
      'Calcium in PM2.5 (Ca)',
      'Chloride in PM2.5 (Cl)',
      'Potassium in PM2.5 (K)',
      'Magnesium in PM2.5 (Mg)',
      'Sodium in PM2.5 (Na)',
      'Ammonium in PM2.5 (NH4)',
      'Nitrate in PM2.5 (NO3)',
      'Sulphate in PM2.5 (SO4)',
      'Gaseous ammonia (NH3)',
      'Gaseous Sulphur dioxide (SO2)'
    ]
    this.timeout(900000)
    await browser.url('')
    await browser.deleteCookies()
    await browser.maximizeWindow()
    await startNowPage.startNowBtnClick()
    await hubPage.getCreateCustomDataSet.click()
    for (const pollutant of pollutantsToCheck) {
      await customselectionPage.getClearSelectionsLink.click()
      await customselectionPage.getAddPollutantLink.click()
      await addPollutantPage.getAddPollutantOption.click()
      await addPollutantPage.addPollutant(pollutant)
      await common.continueButton.click()
      const dataSource = await customselectionPage.getDataSourcesValue.getText()
      const expectedDataSource = `Other data from Defra
UKEAP: MARGA network`

      await expect(dataSource).toMatch(expectedDataSource)
    }
  })

  it('AQD-1334, add polltants for Marga Network and acid gas, Display applicable Data Sources', async function () {
    const pollutantsToCheck = [
      'Gaseous nitric acid (HNO3)',
      'Gaseous nitrous acid (HNO2)',
      'Gaseous hydrochloric acid (HCl)'
    ]
    this.timeout(900000)
    await browser.url('')
    await browser.deleteCookies()
    await browser.maximizeWindow()
    await startNowPage.startNowBtnClick()
    await hubPage.getCreateCustomDataSet.click()
    for (const pollutant of pollutantsToCheck) {
      await customselectionPage.getClearSelectionsLink.click()
      await customselectionPage.getAddPollutantLink.click()
      await addPollutantPage.getAddPollutantOption.click()
      await addPollutantPage.addPollutant(pollutant)
      await common.continueButton.click()
      const dataSource = await customselectionPage.getDataSourcesValue.getText()
      const expectedDataSource = `Other data from Defra
UKEAP - Acid Gas & Aerosol Network
UKEAP: MARGA network`

      await expect(dataSource).toMatch(expectedDataSource)
    }
  })

  it('AQD-1810, add polltants for only UKEAP Network: Rural Mercury Network , Display applicable Data Sources', async function () {
    const pollutantsToCheck = [
      'Elemental mercury (Hg)',
      'Mercury in PM2.5 (Hg)',
      'Reactive mercury (Hg)',
      'Total gaseous mercury (TGM)'
    ]
    this.timeout(900000)
    await browser.url('')
    await browser.deleteCookies()
    await browser.maximizeWindow()
    await startNowPage.startNowBtnClick()
    await hubPage.getCreateCustomDataSet.click()
    for (const pollutant of pollutantsToCheck) {
      await customselectionPage.getClearSelectionsLink.click()
      await customselectionPage.getAddPollutantLink.click()
      await addPollutantPage.getAddPollutantOption.click()
      await addPollutantPage.addPollutant(pollutant)
      await common.continueButton.click()
      const dataSource = await customselectionPage.getDataSourcesValue.getText()
      const expectedDataSource = `Other data from Defra
UKEAP: Rural Mercury network`

      await expect(dataSource).toBe(expectedDataSource)
    }
  })
})

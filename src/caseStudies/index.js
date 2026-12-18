import annualReturn from './annualReturn.js'
import bdc from './bdc.js'
import cartaHome from './cartaHome.js'
import gp from './gp.js'

// every case study, by the slug in its address (/work/<slug>)
export const CASE_STUDIES = {
  [annualReturn.slug]: annualReturn,
  [bdc.slug]: bdc,
  [cartaHome.slug]: cartaHome,
  [gp.slug]: gp,
}

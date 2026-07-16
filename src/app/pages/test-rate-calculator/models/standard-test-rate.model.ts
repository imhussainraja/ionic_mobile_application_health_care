export interface StandardTestRate {
  id: number;
  code: string;
  name: string;
  synonyms: string | null;
  type: number;
  isSpecial: boolean;
  specimenTitle: string | null;
  specimenReqQuantity: string | null;
  instructionTitle: string | null;
  instructions: string | null;
  instructionsHTML: string | null;
  descriptionTitle: string | null;
  description: string | null;
  descriptionHTML: string | null;
  testDays: string | null;
  reportDays: string | null;
  rate: number | null;
  welfareRate: number | null;
  zakatRate: number | null;
  templateID: number;
  reportDate: string | null;
  reportTime: number;
  testDate: string | null;
  rateTypeID: number;
  testType: number;
  testGender: number;
  isFixPrice: number;
  standardRateTypeID: number;
  testDetails: string | null;
  displayCriteria: string | null;
}

export interface StandardTestRatesResponse {
  status: number;
  message: string;
  data: StandardTestRate[];
}

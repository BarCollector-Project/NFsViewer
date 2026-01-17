
export interface NFeData {
  chNFe: string;
  protNFe?: {
    tpAmb: string;
    verAplic: string;
    chNFe: string;
    dhRecbto: string;
    nProt: string;
    digVal: string;
    cStat: string;
    xMotivo: string;
  };
  ide: {
    cUF: string;
    natOp: string;
    mod: string;
    serie: string;
    nNF: string;
    dhEmi: string;
    tpNF: string;
    idDest: string;
    tpImp: string;
    tpEmis: string;
    finNFe: string;
    indFinal: string;
    indPres: string;
    procEmi: string;
    verProc: string;
    dhSaiEnt?: string;
  };
  emit: {
    CNPJ: string;
    xNome: string;
    xFant: string;
    IE: string;
    IEST?: string;
    IM?: string;
    CNAE?: string;
    CRT: string;
    enderEmit: {
      xLgr: string;
      nro: string;
      xBairro: string;
      cMun: string;
      xMun: string;
      UF: string;
      CEP: string;
      cPais: string;
      xPais: string;
      fone?: string;
    };
  };
  dest: {
    CNPJ?: string;
    CPF?: string;
    idEstrangeiro?: string;
    xNome: string;
    IE?: string;
    email?: string;
    enderDest: {
      xLgr: string;
      nro: string;
      xBairro: string;
      cMun: string;
      xMun: string;
      UF: string;
      CEP: string;
      fone?: string;
    };
  };
  det: Array<{
    nItem: string;
    prod: {
      cProd: string;
      cEAN: string;
      xProd: string;
      NCM: string;
      CEST?: string;
      CFOP: string;
      uCom: string;
      qCom: string;
      vUnCom: string;
      vProd: string;
      vDesc?: string;
      vOutro?: string;
      vFrete?: string;
      vSeg?: string;
      xPed?: string;
      nItemPed?: string;
      nFCI?: string;
    };
    imposto: {
      vTotTrib?: string;
      ICMS: any;
      IPI?: any;
      PIS: any;
      COFINS: any;
      II?: any;
      ISSQN?: any;
      ICMSUFDest?: any;
    };
    rastro?: Array<any>;
  }>;
  total: {
    ICMSTot: {
      vBC: string;
      vICMS: string;
      vICMSDeson: string;
      vFCPUFDest?: string;
      vICMSUFDest?: string;
      vICMSUFRemet?: string;
      vBCST: string;
      vST: string;
      vFCP?: string;
      vFCPST?: string;
      vFCPSTRet?: string;
      vProd: string;
      vFrete: string;
      vSeg: string;
      desc: string;
      vII: string;
      vIPI: string;
      vIPIDevol?: string;
      vPIS: string;
      vCOFINS: string;
      vOutro: string;
      vNF: string;
      vTotTrib?: string;
    };
    retTrib?: {
      vRetPIS?: string;
      vRetCOFINS?: string;
      vRetCSLL?: string;
      vBCIRRF?: string;
      vIRRF?: string;
      vBCRetPrev?: string;
      vRetPrev?: string;
    };
  };
  transp: {
    modFrete: string;
    transporta?: {
      CNPJ?: string;
      CPF?: string;
      xNome?: string;
      IE?: string;
      xEnder?: string;
      xMun?: string;
      UF?: string;
    };
    veicTransp?: {
      placa?: string;
      UF?: string;
      RNTC?: string;
    };
    vol?: Array<{
      qVol?: string;
      esp?: string;
      marca?: string;
      nVol?: string;
      pesoL?: string;
      pesoB?: string;
    }>;
  };
  cobr?: {
    fat?: {
      nFat?: string;
      vOrig?: string;
      vDesc?: string;
      vLiq?: string;
    };
    dup?: Array<{
      nDup: string;
      dVenc: string;
      vDup: string;
    }>;
  };
  pag?: {
    detPag: Array<{
      tPag: string;
      vPag: string;
      card?: any;
    }>;
  };
  infAdic?: {
    infAdFisco?: string;
    infCpl?: string;
    obsCont?: Array<any>;
    procRef?: Array<any>;
  };
  exporta?: {
    UFSaidaPais?: string;
    xLocExporta?: string;
    xLocDespacho?: string;
  };
  compra?: {
    xNEmp?: string;
    xPed?: string;
    xCont?: string;
  };
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

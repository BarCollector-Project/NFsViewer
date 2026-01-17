
import { NFeData } from '../types';

export const parseNFeXML = (xmlText: string): NFeData | null => {
  try {
    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(xmlText, "text/xml");

    const getTagValue = (parent: Element | Document | null, tag: string) => 
      parent?.getElementsByTagName(tag)[0]?.textContent || "";

    const getAllTags = (parent: Element | Document | null, tag: string) => {
      const tags = parent?.getElementsByTagName(tag);
      if (!tags) return [];
      const results = [];
      for (let i = 0; i < tags.length; i++) {
        const item: any = {};
        for (let j = 0; j < tags[i].children.length; j++) {
          item[tags[i].children[j].tagName] = tags[i].children[j].textContent;
        }
        results.push(item);
      }
      return results;
    };

    const infNFe = xmlDoc.getElementsByTagName("infNFe")[0];
    if (!infNFe) return null;

    const protNFe = xmlDoc.getElementsByTagName("protNFe")[0];
    const ide = xmlDoc.getElementsByTagName("ide")[0];
    const emit = xmlDoc.getElementsByTagName("emit")[0];
    const dest = xmlDoc.getElementsByTagName("dest")[0];
    const total = xmlDoc.getElementsByTagName("total")[0];
    const transp = xmlDoc.getElementsByTagName("transp")[0];
    const cobr = xmlDoc.getElementsByTagName("cobr")[0];
    const pag = xmlDoc.getElementsByTagName("pag")[0];
    const infAdic = xmlDoc.getElementsByTagName("infAdic")[0];

    const det: NFeData['det'] = [];
    const detElements = xmlDoc.getElementsByTagName("det");
    for (let i = 0; i < detElements.length; i++) {
      const d = detElements[i];
      const prod = d.getElementsByTagName("prod")[0];
      const imposto = d.getElementsByTagName("imposto")[0];

      const getImpostoGroup = (node: Element, tag: string) => {
        const parent = node.getElementsByTagName(tag)[0];
        if (!parent) return undefined;
        const data: any = {};
        const processNode = (n: Element) => {
          for (let j = 0; j < n.children.length; j++) {
            const child = n.children[j];
            if (child.children.length > 0) {
              data[child.tagName] = data[child.tagName] || {};
              for (let k = 0; k < child.children.length; k++) {
                data[child.children[k].tagName] = child.children[k].textContent;
              }
            } else {
              data[child.tagName] = child.textContent;
            }
          }
        };
        processNode(parent);
        return data;
      };

      det.push({
        nItem: d.getAttribute("nItem") || "",
        prod: {
          cProd: getTagValue(prod, "cProd"),
          cEAN: getTagValue(prod, "cEAN"),
          xProd: getTagValue(prod, "xProd"),
          NCM: getTagValue(prod, "NCM"),
          CEST: getTagValue(prod, "CEST"),
          CFOP: getTagValue(prod, "CFOP"),
          uCom: getTagValue(prod, "uCom"),
          qCom: getTagValue(prod, "qCom"),
          vUnCom: getTagValue(prod, "vUnCom"),
          vProd: getTagValue(prod, "vProd"),
          vDesc: getTagValue(prod, "vDesc"),
          vOutro: getTagValue(prod, "vOutro"),
          vFrete: getTagValue(prod, "vFrete"),
          vSeg: getTagValue(prod, "vSeg"),
          xPed: getTagValue(prod, "xPed"),
          nItemPed: getTagValue(prod, "nItemPed"),
          nFCI: getTagValue(prod, "nFCI"),
        },
        imposto: {
          vTotTrib: getTagValue(imposto, "vTotTrib"),
          ICMS: getImpostoGroup(imposto, "ICMS"),
          PIS: getImpostoGroup(imposto, "PIS"),
          COFINS: getImpostoGroup(imposto, "COFINS"),
          IPI: getImpostoGroup(imposto, "IPI"),
          II: getImpostoGroup(imposto, "II"),
          ISSQN: getImpostoGroup(imposto, "ISSQN"),
          IBS: getImpostoGroup(imposto, "IBS"),
          CBS: getImpostoGroup(imposto, "CBS"),
          IS: getImpostoGroup(imposto, "IS"),
        },
        rastro: getAllTags(d, "rastro"),
      } as any);
    }

    return {
      chNFe: infNFe.getAttribute("Id")?.replace("NFe", "") || "",
      protNFe: protNFe ? {
        tpAmb: getTagValue(protNFe, "tpAmb"),
        verAplic: getTagValue(protNFe, "verAplic"),
        chNFe: getTagValue(protNFe, "chNFe"),
        dhRecbto: getTagValue(protNFe, "dhRecbto"),
        nProt: getTagValue(protNFe, "nProt"),
        digVal: getTagValue(protNFe, "digVal"),
        cStat: getTagValue(protNFe, "cStat"),
        xMotivo: getTagValue(protNFe, "xMotivo"),
      } : undefined,
      ide: {
        cUF: getTagValue(ide, "cUF"),
        natOp: getTagValue(ide, "natOp"),
        mod: getTagValue(ide, "mod"),
        serie: getTagValue(ide, "serie"),
        nNF: getTagValue(ide, "nNF"),
        dhEmi: getTagValue(ide, "dhEmi"),
        dhSaiEnt: getTagValue(ide, "dhSaiEnt"),
        tpNF: getTagValue(ide, "tpNF"),
        idDest: getTagValue(ide, "idDest"),
        tpImp: getTagValue(ide, "tpImp"),
        tpEmis: getTagValue(ide, "tpEmis"),
        finNFe: getTagValue(ide, "finNFe"),
        indFinal: getTagValue(ide, "indFinal"),
        indPres: getTagValue(ide, "indPres"),
        procEmi: getTagValue(ide, "procEmi"),
        verProc: getTagValue(ide, "verProc"),
      },
      emit: {
        CNPJ: getTagValue(emit, "CNPJ"),
        xNome: getTagValue(emit, "xNome"),
        xFant: getTagValue(emit, "xFant"),
        IE: getTagValue(emit, "IE"),
        CRT: getTagValue(emit, "CRT"),
        enderEmit: {
          xLgr: getTagValue(emit, "xLgr"),
          nro: getTagValue(emit, "nro"),
          xBairro: getTagValue(emit, "xBairro"),
          cMun: getTagValue(emit, "cMun"),
          xMun: getTagValue(emit, "xMun"),
          UF: getTagValue(emit, "UF"),
          CEP: getTagValue(emit, "CEP"),
          fone: getTagValue(emit, "fone"),
          cPais: getTagValue(emit, "cPais"),
          xPais: getTagValue(emit, "xPais"),
        }
      },
      dest: {
        CNPJ: getTagValue(dest, "CNPJ"),
        CPF: getTagValue(dest, "CPF"),
        xNome: getTagValue(dest, "xNome"),
        IE: getTagValue(dest, "IE"),
        enderDest: {
          xLgr: getTagValue(dest, "xLgr"),
          nro: getTagValue(dest, "nro"),
          xBairro: getTagValue(dest, "xBairro"),
          cMun: getTagValue(dest, "cMun"),
          xMun: getTagValue(dest, "xMun"),
          UF: getTagValue(dest, "UF"),
          CEP: getTagValue(dest, "CEP"),
        }
      },
      det,
      total: {
        ICMSTot: {
          vBC: getTagValue(total, "vBC"),
          vICMS: getTagValue(total, "vICMS"),
          vBCST: getTagValue(total, "vBCST"),
          vST: getTagValue(total, "vST"),
          vProd: getTagValue(total, "vProd"),
          vFrete: getTagValue(total, "vFrete"),
          vSeg: getTagValue(total, "vSeg"),
          desc: getTagValue(total, "vDesc"),
          vII: getTagValue(total, "vII"),
          vIPI: getTagValue(total, "vIPI"),
          vPIS: getTagValue(total, "vPIS"),
          vCOFINS: getTagValue(total, "vCOFINS"),
          vOutro: getTagValue(total, "vOutro"),
          vNF: getTagValue(total, "vNF"),
        }
      },
      transp: {
        modFrete: getTagValue(transp, "modFrete"),
        vol: getAllTags(transp, "vol")
      },
      cobr: {
        fat: {
          nFat: getTagValue(cobr, "nFat"),
          vOrig: getTagValue(cobr, "vOrig"),
          vLiq: getTagValue(cobr, "vLiq"),
        },
        dup: getAllTags(cobr, "dup")
      },
      pag: {
        detPag: getAllTags(pag, "detPag")
      },
      infAdic: {
        infCpl: getTagValue(infAdic, "infCpl"),
        infAdFisco: getTagValue(infAdic, "infAdFisco"),
      }
    } as any;
  } catch (e) {
    console.error("Error parsing XML", e);
    return null;
  }
};

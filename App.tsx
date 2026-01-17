
import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI } from '@google/genai';
import { parseNFeXML } from './services/xmlParser';
import { NFeData, ChatMessage } from './types';
import { InfoBlock } from './components/InfoBlock';

declare const jspdf: any;

const App: React.FC = () => {
  const [nfe, setNfe] = useState<NFeData | null>(null);
  const [activeTab, setActiveTab] = useState<'view' | 'chat' | 'image'>('view');
  const [viewSubTab, setViewSubTab] = useState<'geral' | 'emit' | 'dest' | 'prod' | 'total' | 'transp' | 'cobr' | 'adic' | 'pag'>('geral');
  const [expandedItem, setExpandedItem] = useState<string | null>(null);
  
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const [imagePrompt, setImagePrompt] = useState('');
  const [generatedImageUrl, setGeneratedImageUrl] = useState<string | null>(null);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);

  const formatCurrency = (val: string | number | undefined) => 
    parseFloat(String(val || '0')).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  const toggleExpand = (id: string) => setExpandedItem(expandedItem === id ? null : id);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const text = ev.target?.result as string;
        const parsed = parseNFeXML(text);
        if (parsed) setNfe(parsed);
      };
      reader.readAsText(file);
    }
  };

  const generateDANFE = () => {
    if (!nfe) return;
    const doc = new jspdf.jsPDF();
    const margin = 10;
    let currentY = 15;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.rect(margin, currentY, 140, 15);
    doc.setFontSize(7);
    doc.text("RECEBEMOS DE " + nfe.emit.xNome + " OS PRODUTOS/SERVIÇOS CONSTANTES DA NF INDICADA AO LADO", margin + 2, currentY + 5, { maxWidth: 135 });
    doc.rect(margin + 140, currentY, 50, 15);
    doc.setFontSize(10);
    doc.text("NF-e", margin + 155, currentY + 7);
    doc.setFontSize(8);
    doc.text("Nº: " + nfe.ide.nNF, margin + 145, currentY + 12);
    currentY += 20;

    doc.rect(margin, currentY, 80, 25);
    doc.setFontSize(9);
    doc.text(nfe.emit.xNome.substring(0, 40), margin + 2, currentY + 6);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(6);
    doc.text(nfe.emit.enderEmit.xLgr + ", " + nfe.emit.enderEmit.nro, margin + 2, currentY + 12);
    doc.text(nfe.emit.enderEmit.xBairro + " - " + nfe.emit.enderEmit.xMun + "/" + nfe.emit.enderEmit.UF, margin + 2, currentY + 15);
    doc.text("CNPJ: " + nfe.emit.CNPJ, margin + 2, currentY + 19);

    doc.rect(margin + 80, currentY, 35, 25);
    doc.setFont("helvetica", "bold");
    doc.text("DANFE", margin + 92, currentY + 6);
    doc.setFontSize(5);
    doc.setFont("helvetica", "normal");
    doc.text("Documento Auxiliar da", margin + 83, currentY + 12);
    doc.text("Nota Fiscal Eletrônica", margin + 83, currentY + 15);

    doc.rect(margin + 115, currentY, 75, 25);
    doc.setFontSize(7);
    doc.setFont("helvetica", "bold");
    doc.text("CHAVE DE ACESSO", margin + 117, currentY + 5);
    doc.setFont("courier", "normal");
    doc.text(nfe.chNFe.match(/.{1,4}/g)?.join(' ') || "", margin + 117, currentY + 12, { maxWidth: 70 });
    currentY += 30;

    doc.setFont("helvetica", "bold");
    doc.text("CÁLCULO DO IMPOSTO", margin, currentY - 2);
    doc.rect(margin, currentY, 190, 12);
    doc.setFontSize(6);
    doc.text("BASE DE CÁLCULO ICMS", margin + 2, currentY + 4);
    doc.text("VALOR DO ICMS", margin + 40, currentY + 4);
    doc.text("VALOR TOTAL DOS PRODUTOS", margin + 150, currentY + 4);
    doc.setFontSize(8);
    doc.text(formatCurrency(nfe.total.ICMSTot.vBC), margin + 2, currentY + 9);
    doc.text(formatCurrency(nfe.total.ICMSTot.vICMS), margin + 40, currentY + 9);
    doc.text(formatCurrency(nfe.total.ICMSTot.vProd), margin + 150, currentY + 9);
    currentY += 20;

    const tableData = nfe.det.map(d => [
      d.prod.cProd,
      d.prod.xProd.substring(0, 40),
      d.prod.NCM,
      d.prod.CFOP,
      d.prod.uCom,
      d.prod.qCom,
      formatCurrency(d.prod.vUnCom),
      formatCurrency(d.prod.vProd)
    ]);

    (doc as any).autoTable({
      startY: currentY,
      head: [['CÓD.', 'DESCRIÇÃO', 'NCM', 'CFOP', 'UN', 'QTD', 'V.UNIT', 'V.TOTAL']],
      body: tableData,
      theme: 'grid',
      headStyles: { fillColor: [240, 240, 240], textColor: [0, 0, 0], fontSize: 7 },
      bodyStyles: { fontSize: 6 },
      margin: { left: margin, right: margin }
    });

    doc.save(`DANFE_${nfe.ide.nNF}.pdf`);
  };

  const renderTechGrid = (data: any, title?: string, color: string = "slate") => {
    if (!data || typeof data !== 'object' || Object.keys(data).length === 0) return null;
    return (
      <div className={`border border-${color}-200 rounded overflow-hidden mb-3 shadow-sm`}>
        {title && <div className={`bg-${color}-100 px-2 py-1 text-[9px] font-black uppercase text-${color}-700 border-b border-${color}-200`}>{title}</div>}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-x-4 gap-y-2 p-3 bg-white">
          {Object.entries(data).map(([key, val]) => (
            val && typeof val !== 'object' && (
              <div key={key} className="flex flex-col border-b border-slate-50 pb-1">
                <span className="text-[7px] text-slate-400 font-bold uppercase truncate">{key}</span>
                <span className="text-[10px] text-slate-700 font-mono font-medium truncate" title={String(val)}>{String(val)}</span>
              </div>
            )
          ))}
        </div>
      </div>
    );
  };

  const sendMessage = async () => {
    if (!chatInput.trim()) return;
    setChatMessages(p => [...p, { role: 'user', content: chatInput }]);
    const currentInput = chatInput;
    setChatInput('');
    setIsChatLoading(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const res = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: [{ parts: [{ text: (nfe ? `XML Data: ${JSON.stringify(nfe)}. ` : "") + currentInput }] }],
        config: { systemInstruction: "Você é um Analista Fiscal Master especializado no portal FSist. Ajude a verificar NCM, CFOP, impostos de reforma e validade de lotes." }
      });
      setChatMessages(p => [...p, { role: 'assistant', content: res.text || "Sem resposta." }]);
    } catch (err) { 
      setChatMessages(p => [...p, { role: 'assistant', content: "Erro na análise técnica." }]);
    } finally { setIsChatLoading(false); }
  };

  return (
    <div className="flex flex-col h-screen bg-[#f0f2f5] text-slate-900 overflow-hidden font-sans">
      <header className="bg-[#32c24d] text-white p-3 shadow-md flex justify-between items-center z-50 shrink-0">
        <div className="flex items-center gap-4">
          <div className="bg-white p-1 rounded-sm shadow-sm">
            <svg className="w-8 h-8 text-[#32c24d]" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>
          </div>
          <div>
            <h1 className="text-xl font-black uppercase tracking-tighter leading-none">FSIST AUDIT PRO</h1>
            <p className="text-[8px] opacity-90 font-bold uppercase tracking-[0.2em] mt-1">Audit Tool | NFe & Reforma Tributária</p>
          </div>
        </div>
        <div className="flex gap-2">
           {nfe && (
             <button onClick={generateDANFE} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-sm text-[10px] font-black transition-all shadow-md uppercase flex items-center gap-2">
               PDF DANFE
             </button>
           )}
           <label className="bg-white text-[#32c24d] hover:bg-slate-100 px-6 py-2 rounded-sm text-[10px] font-black cursor-pointer transition-all shadow-md uppercase border-b-2 border-slate-300">
            Importar XML
            <input type="file" accept=".xml" onChange={handleFileUpload} className="hidden" />
          </label>
        </div>
      </header>

      <nav className="bg-white border-b border-slate-300 flex px-4 gap-1 shrink-0 shadow-sm z-40">
        {['view', 'chat', 'image'].map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab as any)} className={`px-6 py-3 text-[10px] font-black uppercase tracking-wider transition-all ${activeTab === tab ? 'bg-slate-50 text-[#32c24d] border-x border-t border-slate-300 -mb-[1px]' : 'text-slate-400'}`}>
            {tab === 'view' ? 'Dados da Nota' : tab === 'chat' ? 'Analista IA' : 'Visual Logístico'}
          </button>
        ))}
      </nav>

      <main className="flex-1 overflow-hidden flex flex-col p-4">
        {activeTab === 'view' && nfe && (
          <div className="flex-1 flex flex-col bg-white border border-slate-300 shadow-xl overflow-hidden rounded-sm">
            <div className="bg-slate-100 border-b p-2 flex justify-between items-center text-[9px]">
              <div className="flex gap-4 items-center">
                <span className="bg-[#32c24d] text-white px-2 py-0.5 rounded font-black">CHAVE</span>
                <span className="font-mono text-slate-800 font-bold text-xs tracking-tighter">{nfe.chNFe}</span>
              </div>
              <div className="flex gap-3 font-bold uppercase text-slate-500">
                <span>Prot: <b className="text-slate-800">{nfe.protNFe?.nProt || 'N/A'}</b></span>
                <span className="bg-emerald-100 text-emerald-800 px-2 rounded">Status: {nfe.protNFe?.cStat}</span>
              </div>
            </div>

            <div className="bg-white border-b flex overflow-x-auto no-scrollbar shrink-0">
              {[
                {id: 'geral', label: 'Geral'},
                {id: 'emit', label: 'Emitente'},
                {id: 'dest', label: 'Destinatário'},
                {id: 'prod', label: 'Produtos'},
                {id: 'total', label: 'Totais'},
                {id: 'transp', label: 'Transporte'},
                {id: 'cobr', label: 'Financeiro'},
                {id: 'adic', label: 'Informações'}
              ].map(st => (
                <button key={st.id} onClick={() => setViewSubTab(st.id as any)} className={`px-4 py-3 text-[9px] font-black uppercase whitespace-nowrap border-r transition-colors ${viewSubTab === st.id ? 'bg-[#32c24d] text-white' : 'text-slate-500 hover:bg-slate-100'}`}>
                  {st.label}
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto p-4 bg-slate-50">
              {viewSubTab === 'geral' && (
                <div className="space-y-4">
                  <div className="section-header !mt-0 !bg-[#32c24d] !text-white text-[10px] uppercase">Identificação da NFe</div>
                  <div className="info-grid shadow-sm">
                    <InfoBlock label="Número" value={nfe.ide.nNF} />
                    <InfoBlock label="Série" value={nfe.ide.serie} />
                    <InfoBlock label="Emissão" value={nfe.ide.dhEmi} />
                    <InfoBlock label="Natureza Op" value={nfe.ide.natOp} />
                  </div>
                </div>
              )}

              {viewSubTab === 'emit' && (
                <div className="space-y-4">
                  <div className="section-header !mt-0 !bg-[#32c24d] !text-white uppercase">Emitente</div>
                  <div className="info-grid">
                    <div className="info-cell col-span-2"><div className="info-label">Razão Social</div><div className="info-value font-black text-blue-900">{nfe.emit.xNome}</div></div>
                    <InfoBlock label="CNPJ" value={nfe.emit.CNPJ} />
                    <InfoBlock label="IE" value={nfe.emit.IE} />
                  </div>
                </div>
              )}

              {viewSubTab === 'prod' && (
                <div className="space-y-3">
                  <div className="section-header !mt-0 !bg-[#32c24d] !text-white uppercase">Produtos e Tributos Técnicos</div>
                  {nfe.det.map((item) => (
                    <div key={item.nItem} className="bg-white border border-slate-200 rounded-sm mb-2 shadow-sm overflow-hidden">
                      <div onClick={() => toggleExpand(item.nItem)} className={`p-3 cursor-pointer flex justify-between items-center transition-all ${expandedItem === item.nItem ? 'bg-slate-800 text-white' : 'hover:bg-slate-50'}`}>
                        <div className="flex gap-4 items-center">
                          <span className={`px-2 py-1 rounded text-[10px] font-black ${expandedItem === item.nItem ? 'bg-white text-slate-900' : 'bg-[#32c24d] text-white'}`}>{item.nItem}</span>
                          <div>
                            <p className="text-[11px] font-black uppercase tracking-tight">{item.prod.xProd}</p>
                            <p className="text-[9px] font-bold mt-1 text-slate-400">NCM: {item.prod.NCM} | CFOP: {item.prod.CFOP}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-black">{formatCurrency(item.prod.vProd)}</p>
                        </div>
                      </div>

                      {expandedItem === item.nItem && (
                        <div className="p-4 bg-white border-t space-y-4">
                          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-2">
                             <InfoBlock label="Código" value={item.prod.cProd} />
                             <InfoBlock label="EAN" value={item.prod.cEAN} />
                             <InfoBlock label="Unidade" value={item.prod.uCom} />
                             <InfoBlock label="Qtd" value={item.prod.qCom} />
                             <InfoBlock label="Valor Unit" value={formatCurrency(item.prod.vUnCom)} />
                             <InfoBlock label="FCI" value={item.prod.nFCI} />
                          </div>

                          {item.rastro && item.rastro.length > 0 && (
                            <div className="border-t pt-2">
                               <p className="text-[9px] font-black text-blue-900 mb-2 uppercase tracking-widest">Rastro de Lote / Validade</p>
                               {item.rastro.map((r, ri) => renderTechGrid(r, `Lote #${ri+1}`, "blue"))}
                            </div>
                          )}

                          <div className="border-t pt-2 space-y-2">
                             <p className="text-[9px] font-black text-slate-800 mb-2 uppercase tracking-widest">Tributos Detalhados (Auditoria FSist)</p>
                             {renderTechGrid(item.imposto.ICMS, "ICMS / ST", "blue")}
                             <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                {renderTechGrid(item.imposto.IBS, "IBS (Reforma)", "emerald")}
                                {renderTechGrid(item.imposto.CBS, "CBS (Reforma)", "emerald")}
                             </div>
                             <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                {renderTechGrid(item.imposto.PIS, "PIS", "slate")}
                                {renderTechGrid(item.imposto.COFINS, "COFINS", "slate")}
                                {renderTechGrid(item.imposto.IPI, "IPI", "slate")}
                             </div>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {viewSubTab === 'total' && (
                <div className="space-y-4">
                  <div className="section-header !mt-0 !bg-[#32c24d] !text-white uppercase">Resumo Financeiro</div>
                  <div className="info-grid shadow-md">
                    <InfoBlock label="VLR PRODUTOS" value={formatCurrency(nfe.total.ICMSTot.vProd)} />
                    <InfoBlock label="VLR ICMS" value={formatCurrency(nfe.total.ICMSTot.vICMS)} />
                    <InfoBlock label="VLR IPI" value={formatCurrency(nfe.total.ICMSTot.vIPI)} />
                    <div className="info-cell bg-slate-900 text-white col-span-2 flex justify-between items-center p-4">
                      <span className="text-xs font-black uppercase text-slate-400">Total da Nota</span>
                      <span className="text-3xl font-black">{formatCurrency(nfe.total.ICMSTot.vNF)}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'chat' && (
          <div className="flex-1 flex flex-col bg-white rounded shadow-xl overflow-hidden border">
             <div className="bg-[#32c24d] p-4 text-white font-black text-[10px] uppercase flex items-center gap-2">
                Analista Fiscal IA - Padrão FSist
             </div>
             <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
                {chatMessages.map((m, i) => (
                  <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[85%] p-3 rounded-lg text-sm shadow-md ${m.role === 'user' ? 'bg-[#32c24d] text-white rounded-tr-none' : 'bg-white border-l-4 border-[#32c24d] rounded-tl-none'}`}>
                      {m.content}
                    </div>
                  </div>
                ))}
                {isChatLoading && <div className="text-center py-4 text-[10px] font-black text-slate-400 animate-pulse">AUDITANDO XML...</div>}
                <div ref={chatEndRef} />
             </div>
             <div className="p-4 border-t flex gap-2">
                <input type="text" value={chatInput} onChange={e => setChatInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && sendMessage()} className="flex-1 border-2 rounded-sm px-4 py-3 outline-none focus:border-[#32c24d] text-sm" placeholder="Pergunte sobre impostos, rastro ou validade..." />
                <button onClick={sendMessage} className="bg-[#32c24d] text-white px-8 py-2 rounded-sm font-black uppercase">Analisar</button>
             </div>
          </div>
        )}
      </main>

      <footer className="bg-slate-900 text-slate-500 px-6 py-2 text-[7px] flex justify-between items-center font-bold uppercase tracking-widest shrink-0">
        <div className="flex gap-4">
          <span>FSIST AUDIT ENGINE v4.0</span>
          <span>© 2025</span>
        </div>
        <span className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 bg-[#32c24d] rounded-full shadow-[0_0_8px_#32c24d]"></div> 
          AI ANALYTICS: GEMINI 3 PRO PREVIEW
        </span>
      </footer>
    </div>
  );
};

export default App;

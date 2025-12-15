import React, { useState } from 'react';
import { Mail, Send, Sparkles, CheckCircle2, ChevronRight, RefreshCcw } from 'lucide-react';
import { Lead, GeneratedEmail } from '../types';
import { generateEmailDraft } from '../services/geminiService';

interface EmailCampaignProps {
  leads: Lead[];
  updateLeadStatus: (leadId: string, status: Lead['status']) => void;
}

export const EmailCampaign: React.FC<EmailCampaignProps> = ({ leads, updateLeadStatus }) => {
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [productDesc, setProductDesc] = useState('Our AI-driven marketing automation platform that scales outreach 10x.');
  const [senderName, setSenderName] = useState('Alex from AutoLead');
  
  const [isDrafting, setIsDrafting] = useState(false);
  const [draft, setDraft] = useState<GeneratedEmail | null>(null);
  const [sendingState, setSendingState] = useState<'idle' | 'sending' | 'sent'>('idle');

  // Filter only new leads for outreach
  const eligibleLeads = leads.filter(l => l.status === 'new');

  const handleGenerateDraft = async () => {
    if (!selectedLead) return;
    setIsDrafting(true);
    setDraft(null);
    setSendingState('idle');
    try {
      const email = await generateEmailDraft(selectedLead, productDesc, senderName);
      setDraft(email);
    } catch (e) {
      console.error(e);
    } finally {
      setIsDrafting(false);
    }
  };

  const handleSend = () => {
    if (!selectedLead) return;
    setSendingState('sending');
    
    // Simulate sending delay
    setTimeout(() => {
        setSendingState('sent');
        updateLeadStatus(selectedLead.id, 'contacted');
        setTimeout(() => {
             // Reset for next
             setSelectedLead(null);
             setDraft(null);
             setSendingState('idle');
        }, 2000);
    }, 1500);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-140px)]">
      {/* Lead Selection Column */}
      <div className="lg:col-span-1 bg-white rounded-xl shadow-sm border border-gray-100 flex flex-col overflow-hidden">
        <div className="p-4 border-b border-gray-100">
            <h3 className="font-semibold text-gray-800 flex items-center">
                <Mail className="w-5 h-5 mr-2 text-blue-500" />
                Target Prospects ({eligibleLeads.length})
            </h3>
        </div>
        <div className="overflow-y-auto p-2 space-y-2 flex-1">
            {eligibleLeads.length === 0 ? (
                <div className="text-center p-8 text-gray-400">
                    <p>No new leads available.</p>
                    <p className="text-sm mt-2">Generate some leads first!</p>
                </div>
            ) : (
                eligibleLeads.map(lead => (
                    <div 
                        key={lead.id}
                        onClick={() => {
                            setSelectedLead(lead);
                            setDraft(null);
                            setSendingState('idle');
                        }}
                        className={`p-3 rounded-lg cursor-pointer transition-all border ${
                            selectedLead?.id === lead.id 
                            ? 'bg-blue-50 border-blue-200 ring-1 ring-blue-300' 
                            : 'bg-white border-transparent hover:bg-gray-50 hover:border-gray-200'
                        }`}
                    >
                        <div className="flex justify-between items-start">
                            <h4 className="font-medium text-gray-900">{lead.name}</h4>
                            <span className="text-xs text-gray-400">{lead.role}</span>
                        </div>
                        <p className="text-xs text-gray-500 mt-1 truncate">{lead.company}</p>
                    </div>
                ))
            )}
        </div>
      </div>

      {/* Campaign Configuration & Preview Column */}
      <div className="lg:col-span-2 flex flex-col gap-6">
        
        {/* Context Configuration */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Your Product Pitch</label>
                    <textarea 
                        value={productDesc}
                        onChange={e => setProductDesc(e.target.value)}
                        className="w-full text-sm border-gray-300 rounded-lg shadow-sm focus:border-blue-500 focus:ring-blue-500"
                        rows={2}
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Sender Signature</label>
                    <input 
                        type="text"
                        value={senderName}
                        onChange={e => setSenderName(e.target.value)}
                        className="w-full text-sm border-gray-300 rounded-lg shadow-sm focus:border-blue-500 focus:ring-blue-500"
                    />
                </div>
            </div>
        </div>

        {/* Action Area */}
        <div className="flex-1 bg-white rounded-xl shadow-sm border border-gray-100 flex flex-col relative overflow-hidden">
            {!selectedLead ? (
                <div className="flex-1 flex flex-col items-center justify-center text-gray-400 p-8">
                    <ChevronRight className="w-12 h-12 mb-2 opacity-20" />
                    <p>Select a prospect from the left to begin drafting.</p>
                </div>
            ) : (
                <>
                    <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                        <div>
                            <span className="text-xs font-bold text-gray-500 uppercase">Drafting for</span>
                            <h3 className="font-semibold text-gray-900">{selectedLead.name} <span className="text-gray-400 font-normal">at {selectedLead.company}</span></h3>
                        </div>
                        <button 
                            onClick={handleGenerateDraft}
                            disabled={isDrafting}
                            className="flex items-center px-4 py-2 bg-white border border-purple-200 text-purple-700 rounded-lg text-sm font-medium hover:bg-purple-50 transition-colors shadow-sm"
                        >
                            {isDrafting ? <RefreshCcw className="w-4 h-4 animate-spin mr-2" /> : <Sparkles className="w-4 h-4 mr-2" />}
                            {draft ? 'Regenerate Draft' : 'Generate Email'}
                        </button>
                    </div>

                    <div className="flex-1 p-6 bg-gray-50 overflow-y-auto">
                        {isDrafting ? (
                            <div className="space-y-4 animate-pulse">
                                <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                                <div className="h-32 bg-gray-200 rounded w-full"></div>
                            </div>
                        ) : draft ? (
                            <div className="bg-white p-8 shadow-sm rounded-lg border border-gray-200 max-w-2xl mx-auto">
                                <div className="border-b border-gray-100 pb-4 mb-4">
                                    <p className="text-sm text-gray-500 mb-1">Subject:</p>
                                    <p className="font-medium text-gray-900">{draft.subject}</p>
                                </div>
                                <div className="prose prose-sm text-gray-700 whitespace-pre-wrap font-sans">
                                    {draft.body}
                                </div>
                            </div>
                        ) : (
                            <div className="flex items-center justify-center h-full text-gray-400 text-sm">
                                Click "Generate Email" to create a personalized draft for {selectedLead.name}.
                            </div>
                        )}
                    </div>

                    <div className="p-4 bg-white border-t border-gray-100 flex justify-end">
                         {sendingState === 'sent' ? (
                             <button disabled className="px-6 py-2 bg-green-500 text-white rounded-lg flex items-center font-medium">
                                 <CheckCircle2 className="w-5 h-5 mr-2" />
                                 Sent Successfully!
                             </button>
                         ) : (
                            <button 
                                onClick={handleSend}
                                disabled={!draft || sendingState === 'sending'}
                                className={`px-6 py-2 rounded-lg flex items-center font-medium transition-all ${
                                    !draft || sendingState === 'sending' 
                                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                                    : 'bg-blue-600 text-white hover:bg-blue-700 shadow-md'
                                }`}
                            >
                                {sendingState === 'sending' ? (
                                    <>Sending...</>
                                ) : (
                                    <>
                                        <Send className="w-4 h-4 mr-2" />
                                        Send Email
                                    </>
                                )}
                            </button>
                         )}
                    </div>
                </>
            )}
        </div>
      </div>
    </div>
  );
};
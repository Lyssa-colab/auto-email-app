import React, { useState, useEffect } from 'react';
import { Search, Sparkles, Loader2, Plus, Building2, User } from 'lucide-react';
import { generateLeadsAI } from '../services/geminiService';
import { Lead } from '../types';

interface LeadGeneratorProps {
  onAddLeads: (leads: Lead[]) => void;
  initialNiche?: string;
}

export const LeadGenerator: React.FC<LeadGeneratorProps> = ({ onAddLeads, initialNiche }) => {
  const [niche, setNiche] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedLeads, setGeneratedLeads] = useState<Lead[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initialNiche) {
      setNiche(initialNiche);
    }
  }, [initialNiche]);

  const handleGenerate = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!niche.trim()) return;

    setIsGenerating(true);
    setError(null);
    setGeneratedLeads([]);

    try {
      const leads = await generateLeadsAI(niche, 6);
      setGeneratedLeads(leads);
    } catch (err) {
      setError("Failed to generate leads. Please check your API key and try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  // Auto-trigger if initial niche is provided
  useEffect(() => {
      if (initialNiche && !generatedLeads.length && !isGenerating && !error) {
          handleGenerate();
      }
  }, [initialNiche]);

  const handleSaveAll = () => {
    onAddLeads(generatedLeads);
    setGeneratedLeads([]);
    setNiche('');
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
          <Sparkles className="w-5 h-5 text-purple-500 mr-2" />
          AI Lead Finder
        </h2>
        <p className="text-gray-500 mb-6">Enter a target industry or niche, and our AI will scout for potential prospects fitting your criteria.</p>
        
        <form onSubmit={handleGenerate} className="flex gap-4">
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              value={niche}
              onChange={(e) => setNiche(e.target.value)}
              className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-purple-500 focus:border-purple-500 transition-colors"
              placeholder="e.g. SaaS Startups in Fintech, Local Dental Clinics in Texas..."
            />
          </div>
          <button
            type="submit"
            disabled={isGenerating || !niche}
            className={`px-6 py-3 rounded-lg font-medium text-white transition-all flex items-center ${
              isGenerating || !niche
                ? 'bg-gray-300 cursor-not-allowed'
                : 'bg-purple-600 hover:bg-purple-700 shadow-md hover:shadow-lg'
            }`}
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Scouting...
              </>
            ) : (
              'Find Leads'
            )}
          </button>
        </form>
        
        {error && (
            <div className="mt-4 p-4 bg-red-50 text-red-700 rounded-lg border border-red-100">
                {error}
            </div>
        )}
      </div>

      {generatedLeads.length > 0 && (
        <div className="animate-fade-in space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-700">Found {generatedLeads.length} Prospects</h3>
            <button 
                onClick={handleSaveAll}
                className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm font-medium"
            >
                <Plus className="w-4 h-4 mr-2" />
                Add All to CRM
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {generatedLeads.map((lead) => (
              <div key={lead.id} className="bg-white p-5 rounded-xl border border-gray-200 hover:border-purple-200 hover:shadow-md transition-all group">
                <div className="flex items-start justify-between mb-3">
                  <div className="p-2 bg-blue-50 rounded-lg text-blue-600 group-hover:bg-blue-100 transition-colors">
                    <User className="w-5 h-5" />
                  </div>
                  <span className={`text-xs font-bold px-2 py-1 rounded-full ${
                    lead.matchScore > 80 ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                  }`}>
                    {lead.matchScore}% Match
                  </span>
                </div>
                
                <h4 className="font-bold text-gray-900">{lead.name}</h4>
                <p className="text-sm text-gray-500 mb-4">{lead.role}</p>
                
                <div className="flex items-center text-sm text-gray-600 mb-3">
                    <Building2 className="w-4 h-4 mr-2 text-gray-400" />
                    {lead.company}
                </div>

                <div className="space-y-2">
                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Potential Pain Points</p>
                    <div className="flex flex-wrap gap-2">
                        {lead.painPoints.map((point, i) => (
                            <span key={i} className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                                {point}
                            </span>
                        ))}
                    </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
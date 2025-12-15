import React, { useState } from 'react';
import { ArrowRight, Rocket, Users, Mail, Target, Check } from 'lucide-react';
import { Campaign } from '../types';

interface CreateCampaignProps {
  onCreate: (campaign: Omit<Campaign, 'id' | 'leads' | 'emailsSent' | 'openRate' | 'createdAt'>) => void;
  onCancel: () => void;
}

const strategies = [
  {
    id: 'outreach',
    title: 'Cold Outreach',
    description: 'Direct B2B emails to decision makers.',
    image: 'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=400&q=80',
    icon: Mail
  },
  {
    id: 'network',
    title: 'Network Expansion',
    description: 'Connect with industry peers and partners.',
    image: 'https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=400&q=80',
    icon: Users
  },
  {
    id: 'launch',
    title: 'Product Launch',
    description: 'Announce new features to high-intent leads.',
    image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=400&q=80',
    icon: Rocket
  }
] as const;

export const CreateCampaign: React.FC<CreateCampaignProps> = ({ onCreate, onCancel }) => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: '',
    niche: '',
    role: '',
    location: '',
    strategy: 'outreach' as const
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const fullNiche = `${formData.niche} ${formData.role ? `targeting ${formData.role}s` : ''} ${formData.location ? `in ${formData.location}` : ''}`;
    
    onCreate({
      name: formData.name,
      targetNiche: fullNiche.trim(),
      strategy: formData.strategy,
      status: 'active'
    });
  };

  return (
    <div className="max-w-5xl mx-auto h-full flex flex-col animate-fade-in-up">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-gray-900">Create New Campaign</h2>
        <p className="text-gray-500 mt-2">Define your target audience and strategy to generate high-quality leads.</p>
      </div>

      <div className="flex-1 bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden flex flex-col md:flex-row">
        {/* Form Section */}
        <div className="flex-1 p-8 overflow-y-auto">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Campaign Name</label>
              <input
                type="text"
                required
                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                placeholder="e.g. Q4 SaaS Outreach"
                value={formData.name}
                onChange={e => setFormData({...formData, name: e.target.value})}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-4">Select Strategy</label>
              <div className="grid grid-cols-1 gap-4">
                {strategies.map((s) => (
                  <div 
                    key={s.id}
                    onClick={() => setFormData({...formData, strategy: s.id as any})}
                    className={`relative flex items-center p-4 rounded-xl border-2 cursor-pointer transition-all hover:shadow-md ${
                      formData.strategy === s.id 
                      ? 'border-blue-600 bg-blue-50' 
                      : 'border-gray-100 hover:border-gray-200'
                    }`}
                  >
                    <div className="h-16 w-16 rounded-lg overflow-hidden flex-shrink-0 mr-4">
                        <img src={s.image} alt={s.title} className="h-full w-full object-cover" />
                    </div>
                    <div className="flex-1">
                        <h4 className={`font-bold ${formData.strategy === s.id ? 'text-blue-900' : 'text-gray-900'}`}>{s.title}</h4>
                        <p className="text-sm text-gray-500">{s.description}</p>
                    </div>
                    {formData.strategy === s.id && (
                        <div className="absolute top-4 right-4 bg-blue-600 text-white p-1 rounded-full">
                            <Check className="w-3 h-3" />
                        </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t border-gray-100">
                <h3 className="text-sm font-semibold text-gray-700">Targeting Criteria</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-xs font-medium text-gray-500 mb-1">Target Industry / Niche</label>
                        <input
                            type="text"
                            required
                            className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-blue-500 focus:border-blue-500"
                            placeholder="e.g. Fintech Startups"
                            value={formData.niche}
                            onChange={e => setFormData({...formData, niche: e.target.value})}
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-gray-500 mb-1">Target Role (Optional)</label>
                        <input
                            type="text"
                            className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-blue-500 focus:border-blue-500"
                            placeholder="e.g. CTO, VP of Sales"
                            value={formData.role}
                            onChange={e => setFormData({...formData, role: e.target.value})}
                        />
                    </div>
                    <div className="md:col-span-2">
                        <label className="block text-xs font-medium text-gray-500 mb-1">Location (Optional)</label>
                        <input
                            type="text"
                            className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-blue-500 focus:border-blue-500"
                            placeholder="e.g. San Francisco, Remote, EMEA"
                            value={formData.location}
                            onChange={e => setFormData({...formData, location: e.target.value})}
                        />
                    </div>
                </div>
            </div>

            <div className="flex items-center gap-3 pt-6">
                <button
                    type="button"
                    onClick={onCancel}
                    className="px-6 py-3 rounded-lg font-medium text-gray-600 hover:bg-gray-100 transition-colors"
                >
                    Cancel
                </button>
                <button
                    type="submit"
                    className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center justify-center shadow-lg shadow-blue-200"
                >
                    Create Campaign & Find Leads
                    <ArrowRight className="w-5 h-5 ml-2" />
                </button>
            </div>
          </form>
        </div>

        {/* Visual Preview Side */}
        <div className="hidden md:block w-1/3 bg-gray-50 relative overflow-hidden">
            <img 
                src="https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=800&q=80" 
                alt="Office workspace" 
                className="absolute inset-0 w-full h-full object-cover opacity-80"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-gray-900/80 to-transparent flex flex-col justify-end p-8 text-white">
                <Target className="w-10 h-10 mb-4 text-blue-400" />
                <h3 className="text-2xl font-bold mb-2">Targeted Precision</h3>
                <p className="text-gray-300 text-sm">Our AI analyzes thousands of data points to find the perfect leads for your specific campaign criteria.</p>
            </div>
        </div>
      </div>
    </div>
  );
};
import React, { useState } from 'react';
import { LayoutDashboard, Users, Send, Settings, Bell, Zap, PlusCircle } from 'lucide-react';
import { Dashboard } from './components/Dashboard';
import { LeadGenerator } from './components/LeadGenerator';
import { EmailCampaign } from './components/EmailCampaign';
import { CreateCampaign } from './components/CreateCampaign';
import { AppView, Lead, Campaign } from './types';

// Mock initial data
const INITIAL_LEADS: Lead[] = [
  {
    id: '1',
    name: 'Sarah Chen',
    company: 'TechFlow Solutions',
    role: 'VP of Marketing',
    email: 'sarah.c@techflow.example.com',
    industry: 'SaaS',
    painPoints: ['High CAC', 'Low retention'],
    status: 'new',
    matchScore: 92
  },
  {
    id: '2',
    name: 'Marcus Rodriguez',
    company: 'GreenEarth Energy',
    role: 'Operations Director',
    email: 'm.rodriguez@greenearth.example.com',
    industry: 'Renewable Energy',
    painPoints: ['Operational Inefficiency', 'Scaling Issues'],
    status: 'replied',
    matchScore: 85
  }
];

const INITIAL_CAMPAIGNS: Campaign[] = [
  {
    id: 'c1',
    name: 'Q3 SaaS Outreach',
    targetNiche: 'SaaS Startups',
    strategy: 'outreach',
    leads: [],
    status: 'active',
    emailsSent: 124,
    openRate: 24.5,
    createdAt: new Date()
  }
];

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<AppView>(AppView.DASHBOARD);
  const [leads, setLeads] = useState<Lead[]>(INITIAL_LEADS);
  const [campaigns, setCampaigns] = useState<Campaign[]>(INITIAL_CAMPAIGNS);
  const [activeCampaignNiche, setActiveCampaignNiche] = useState<string | undefined>(undefined);

  const handleAddLeads = (newLeads: Lead[]) => {
    setLeads(prev => [...newLeads, ...prev]);
    // Reset active niche so subsequent lead gens don't get stuck on the same query
    setActiveCampaignNiche(undefined);
    setCurrentView(AppView.CAMPAIGNS); 
  };

  const handleCreateCampaign = (campaignData: Omit<Campaign, 'id' | 'leads' | 'emailsSent' | 'openRate' | 'createdAt'>) => {
    const newCampaign: Campaign = {
      ...campaignData,
      id: crypto.randomUUID(),
      leads: [],
      emailsSent: 0,
      openRate: 0,
      createdAt: new Date()
    };
    setCampaigns(prev => [newCampaign, ...prev]);
    
    // Switch to lead gen and pre-fill the niche
    setActiveCampaignNiche(newCampaign.targetNiche);
    setCurrentView(AppView.LEAD_GEN);
  };

  const updateLeadStatus = (leadId: string, status: Lead['status']) => {
    setLeads(prev => prev.map(l => l.id === leadId ? { ...l, status } : l));
  };

  const SidebarItem = ({ view, icon: Icon, label }: { view: AppView, icon: any, label: string }) => (
    <button
      onClick={() => {
        setCurrentView(view);
        setActiveCampaignNiche(undefined); // Reset active niche when navigating manually
      }}
      className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 ${
        currentView === view
          ? 'bg-blue-50 text-blue-600 font-medium'
          : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
      }`}
    >
      <Icon className="w-5 h-5" />
      <span>{label}</span>
    </button>
  );

  return (
    <div className="min-h-screen bg-gray-50 flex font-sans">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-200 fixed h-full z-10 hidden md:flex flex-col">
        <div className="p-6 flex items-center space-x-2 border-b border-gray-100">
          <div className="bg-blue-600 p-2 rounded-lg">
            <Zap className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold text-gray-800 tracking-tight">AutoLead AI</span>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          <div className="mb-6 px-2">
            <button 
              onClick={() => setCurrentView(AppView.CREATE_CAMPAIGN)}
              className="w-full flex items-center justify-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-3 rounded-xl transition-all shadow-md hover:shadow-lg font-medium"
            >
              <PlusCircle className="w-5 h-5" />
              <span>New Campaign</span>
            </button>
          </div>

          <SidebarItem view={AppView.DASHBOARD} icon={LayoutDashboard} label="Dashboard" />
          <SidebarItem view={AppView.LEAD_GEN} icon={Users} label="Lead Finder" />
          <SidebarItem view={AppView.CAMPAIGNS} icon={Send} label="Campaigns" />
          
          <div className="pt-4 mt-4 border-t border-gray-100">
            <div className="px-4 py-2 text-xs font-semibold text-gray-400 uppercase tracking-wider">
              System
            </div>
            <button className="w-full flex items-center space-x-3 px-4 py-3 text-gray-600 hover:bg-gray-100 rounded-lg">
                <Settings className="w-5 h-5" />
                <span>Settings</span>
            </button>
          </div>
        </nav>

        <div className="p-4 border-t border-gray-100">
          <div className="flex items-center space-x-3 p-2 bg-gray-50 rounded-lg">
            <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-xs">
              JD
            </div>
            <div className="flex-1 overflow-hidden">
              <p className="text-sm font-medium text-gray-900 truncate">John Doe</p>
              <p className="text-xs text-gray-500 truncate">Pro Plan</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 md:ml-64 p-8">
        {/* Header */}
        <header className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {currentView === AppView.DASHBOARD && 'Dashboard'}
              {currentView === AppView.CREATE_CAMPAIGN && 'Campaign Wizard'}
              {currentView === AppView.LEAD_GEN && 'Find New Leads'}
              {currentView === AppView.CAMPAIGNS && 'Active Campaigns'}
            </h1>
            <p className="text-gray-500 text-sm mt-1">
                {currentView === AppView.DASHBOARD && 'Overview of your automation performance.'}
                {currentView === AppView.CREATE_CAMPAIGN && 'Setup a new outreach strategy in minutes.'}
                {currentView === AppView.LEAD_GEN && 'Use AI to scout prospects fitting your campaign criteria.'}
                {currentView === AppView.CAMPAIGNS && 'Personalize and send outreach at scale.'}
            </p>
          </div>
          <div className="flex items-center space-x-4">
            <button className="relative p-2 text-gray-400 hover:text-gray-600 transition-colors">
              <Bell className="w-6 h-6" />
              <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
            </button>
          </div>
        </header>

        {/* Dynamic Content */}
        <div className="animate-fade-in-up">
            {currentView === AppView.DASHBOARD && <Dashboard />}
            {currentView === AppView.CREATE_CAMPAIGN && (
              <CreateCampaign 
                onCreate={handleCreateCampaign} 
                onCancel={() => setCurrentView(AppView.DASHBOARD)} 
              />
            )}
            {currentView === AppView.LEAD_GEN && (
              <LeadGenerator 
                onAddLeads={handleAddLeads} 
                initialNiche={activeCampaignNiche} 
              />
            )}
            {currentView === AppView.CAMPAIGNS && <EmailCampaign leads={leads} updateLeadStatus={updateLeadStatus} />}
        </div>
      </main>

      {/* Mobile Nav Overlay (Simplified) */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 flex justify-around z-50">
          <button onClick={() => setCurrentView(AppView.DASHBOARD)} className={`p-2 ${currentView === AppView.DASHBOARD ? 'text-blue-600' : 'text-gray-400'}`}>
              <LayoutDashboard />
          </button>
          <button onClick={() => setCurrentView(AppView.CREATE_CAMPAIGN)} className={`p-2 ${currentView === AppView.CREATE_CAMPAIGN ? 'text-blue-600' : 'text-gray-400'}`}>
              <PlusCircle />
          </button>
          <button onClick={() => setCurrentView(AppView.CAMPAIGNS)} className={`p-2 ${currentView === AppView.CAMPAIGNS ? 'text-blue-600' : 'text-gray-400'}`}>
              <Send />
          </button>
      </div>
    </div>
  );
};

export default App;
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { CareerProvider, useCareer } from './context/CareerContext';
import { DashboardLayout } from './layouts/DashboardLayout';
import { AgentPage } from './pages/AgentPage';
import { AuthPage } from './pages/AuthPage';
import { DashboardPage } from './pages/DashboardPage';
import { DiscoveryPage } from './pages/DiscoveryPage';
import { LandingPage } from './pages/LandingPage';
import { LearnPage } from './pages/LearnPage';
import { OnboardingPage } from './pages/OnboardingPage';
import { OpportunitiesPage } from './pages/OpportunitiesPage';
import { ProfilePage } from './pages/ProfilePage';
import { ProjectsPage } from './pages/ProjectsPage';
import { RoadmapPage } from './pages/RoadmapPage';

function CareerOSRouter() {
  const { user, workspace, loadingSession, activeTab, loginDemo } = useCareer();
  const [guestScreen, setGuestScreen] = useState<'landing' | 'login' | 'signup'>('landing');

  if (loadingSession) {
    return (
      <div className="min-h-screen bg-[#F8F7FC] flex flex-col items-center justify-center gap-3 text-slate-600">
        <Loader2 className="w-6 h-6 animate-spin text-violet-700" />
        <p className="text-sm font-medium">Loading CareerOS AI...</p>
      </div>
    );
  }

  if (!user || !workspace) {
    if (guestScreen === 'landing') {
      return (
        <LandingPage
          onGetStarted={() => setGuestScreen('signup')}
          onLogin={() => setGuestScreen('login')}
          onTryDemo={() => loginDemo()}
        />
      );
    }
    return (
      <AuthPage
        initialMode={guestScreen === 'signup' ? 'signup' : 'login'}
        onBack={() => setGuestScreen('landing')}
      />
    );
  }

  if (!user.onboardingCompleted) {
    return <OnboardingPage />;
  }

  return (
    <DashboardLayout>
      {activeTab === 'dashboard' && <DashboardPage />}
      {activeTab === 'discovery' && <DiscoveryPage />}
      {activeTab === 'roadmap' && <RoadmapPage />}
      {activeTab === 'learn' && <LearnPage />}
      {activeTab === 'projects' && <ProjectsPage />}
      {activeTab === 'opportunities' && <OpportunitiesPage />}
      {activeTab === 'agent' && <AgentPage />}
      {activeTab === 'profile' && <ProfilePage />}
    </DashboardLayout>
  );
}

export default function App() {
  return (
    <CareerProvider>
      <CareerOSRouter />
    </CareerProvider>
  );
}

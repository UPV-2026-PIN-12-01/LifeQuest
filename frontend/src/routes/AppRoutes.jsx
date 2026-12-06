import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import AuthenticatedLayout from '../components/AuthenticatedLayout.jsx';
import CharacterView from '../pages/CharacterView.jsx';
import ChallengesPage from '../pages/ChallengesPage.jsx';
import GuidePage from '../pages/GuidePage.jsx';
import HomePage from '../pages/HomePage.jsx';
import ProfilePage from '../pages/ProfilePage.jsx';
import SignupPage from '../pages/SignupPage.jsx';
import GoalsPage from '../pages/GoalsPage.jsx';
import FriendProfilePage from '../pages/FriendProfilePage.jsx';
import DashboardPage from '../pages/DashboardPage.jsx';
import AchievementsPage from '../pages/AchievementsPage.jsx';
import BattleDemo from '../pages/BattleDemo.jsx';
import PomodoroPage from '../pages/PomodoroPage.jsx';
import SocialPage from '../pages/SocialPage.jsx';
import DuelPage from '../pages/DuelPage.jsx';

import { hasSession } from '../services/session.js';

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to={hasSession() ? '/home' : '/login'} replace />} />
        
        <Route path="/login" element={<SignupPage />} />
        <Route element={<RequireSession><AuthenticatedLayout /></RequireSession>}>
          <Route path="/character" element={<CharacterView />} />
          <Route path="/challenges" element={<ChallengesPage />} />
          <Route path="/achievements" element={<AchievementsPage />} />
          <Route path="/chat" element={<GuidePage />} />
          <Route path="/guide" element={<Navigate to="/chat" replace />} />
          <Route path="/goals" element={<GoalsPage />} />
          <Route path="/social" element={<SocialPage />} />
          <Route path="/friends" element={<Navigate to="/social?tab=friends" replace />} />
          <Route path="/friends/:friendUserId" element={<FriendProfilePage />} />
          <Route path="/ranking" element={<Navigate to="/social" replace />} />
          <Route path="/duels/:duelId" element={<DuelPage />} />
          <Route path="/home" element={<HomePage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/settings" element={<ProfilePage />} />
          <Route path="/battle" element={<BattleDemo />} />
          <Route path="/focus" element={<PomodoroPage />} />
        </Route>
        <Route path="/profile" element={<Navigate to="/settings" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

function RequireSession({ children }) {
  return hasSession() ? children : <Navigate to="/login" replace />;
}

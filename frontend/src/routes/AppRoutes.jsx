import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import AuthenticatedLayout from '../components/AuthenticatedLayout.jsx';
import PerfilPage from '../pages/PerfilPage.jsx';
import InventarioPage from '../pages/InventarioPage.jsx';
import TiendaPage from '../pages/TiendaPage.jsx';
import ChallengesPage from '../pages/ChallengesPage.jsx';
import GuidePage from '../pages/GuidePage.jsx';
import HomePage from '../pages/HomePage.jsx';
import ProfilePage from '../pages/ProfilePage.jsx';
import SignupPage from '../pages/SignupPage.jsx';
import GoalsPage from '../pages/GoalsPage.jsx';
import FriendsPage from '../pages/FriendsPage.jsx';
import FriendProfilePage from '../pages/FriendProfilePage.jsx';
import AchievementsPage from '../pages/AchievementsPage.jsx';
import BattleDemo from '../pages/BattleDemo.jsx';
import BattleShopPage from '../pages/BattleShopPage.jsx';
import FocusPage from '../pages/FocusPage.jsx';
import RankingPage from '../pages/RankingPage.jsx';
import SocialPage from '../pages/SocialPage.jsx';
import DuelPage from '../pages/DuelPage.jsx';

import { isDemo } from '../services/demoMode.js'
import { hasSession } from '../services/session.js';

export default function AppRoutes() {
  return (
    <BrowserRouter basename={isDemo ? '/demo' : '/'}>
      <Routes>
        <Route path="/" element={<Navigate to={hasSession() ? '/home' : '/login'} replace />} />
        
        {!isDemo && <Route path="/login" element={<SignupPage />} />}
        <Route element={<RequireSession><AuthenticatedLayout /></RequireSession>}>
          <Route path="/character" element={<PerfilPage />} />
          <Route path="/character/inventory" element={<InventarioPage />} />
          <Route path="/character/shop" element={<TiendaPage />} />
          <Route path="/challenges" element={<ChallengesPage />} />
          <Route path="/achievements" element={<AchievementsPage />} />
          <Route path="/chat" element={<GuidePage />} />
          <Route path="/guide" element={<Navigate to="/chat" replace />} />
          <Route path="/goals" element={<GoalsPage />} />
          <Route path="/friends" element={<FriendsPage />} />
          <Route path="/ranking" element={<RankingPage />} />
          <Route path="/friends/:friendUserId" element={<FriendProfilePage />} />
          <Route path="/focus" element={<FocusPage />} />
          <Route path="/social" element={<SocialPage />} />
          <Route path="/duels/:duelId" element={<DuelPage />} />
          <Route path="/home" element={<HomePage />} />
          <Route path="/dashboard" element={<Navigate to="/character?sheet=dashboard" replace />} />
          <Route path="/settings" element={<ProfilePage />} />
          <Route path="/battle" element={<BattleDemo />} />
          <Route path="/battle/shop" element={<BattleShopPage />} />
        </Route>
        {isDemo && <Route path="*" element={<Navigate to="/home" replace />} />}
        <Route path="/profile" element={<Navigate to="/settings" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

function RequireSession({ children }) {
  return hasSession() ? children : <Navigate to="/login" replace />;
}

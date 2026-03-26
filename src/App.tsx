import React from "react";

import { BrowserRouter, Routes, Route } from "react-router-dom";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import ChallengePage from "./features/challenges/view/pages/ChallengePage";
import ChallengesPage from "./features/challenges/view/pages/ChallengesPage";

const queryClient = new QueryClient();

const App = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<ChallengesPage />} />
          <Route path="/challenges/:title" element={<ChallengePage />} />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
};

export default App;

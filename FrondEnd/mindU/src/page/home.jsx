import React from 'react';
import { HomeHero } from '../components/home/homeHero';
import { About } from '../components/home/quemSomos';
import { ComoFunciona } from '../components/home/comoFunciona';
import { PorQueMindU } from '../components/home/cardBeneficios';
import { Depoimentos } from '../components/home/depoimentos';
import { SessaoPlanos } from '../components/home/cardPlanos';

export function Home() {
  return (
    <main>
      <HomeHero />
      <About />
      <ComoFunciona />
      <PorQueMindU />
      <Depoimentos />
      <SessaoPlanos />
    </main>
  );
}

export default Home;
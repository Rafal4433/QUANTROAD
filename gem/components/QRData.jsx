// Treści strony: artykuły i strategie. Wyniki strategii liczy gemSummary.jsx.

(function(){
  const articles = [
    { id:'ike-czy-zwykle-konto', cat:'Podatki', date:'2026-11-29', readMin:5,
      title:'IKE czy zwykłe konto: ile podatku Belki płaci strategia GEM',
      lede:'Ta sama strategia i te same wpłaty od 2000 roku na dwóch kontach. Ile zabiera podatek, ile procent składany od zapłaconego podatku i czego wynik nie uwzględnia.',
      tags:['IKE','podatek Belki','GEM'], href:'ike-czy-zwykle-konto.html' },
    { id:'strategia-gem-jak-dziala', cat:'Strategie', date:'2026-11-29', readMin:5,
      title:'Strategia GEM: jak działa jedna decyzja w miesiącu',
      lede:'Global Equity Momentum raz w miesiącu sprawdza, co rosło najmocniej, i trzyma tylko to. Zasady wersji z symulatora, dwa prawdziwe miesiące z backtestu i słabe strony.',
      tags:['GEM','momentum'], href:'strategia-gem-jak-dziala.html' },
    { id:'gem-w-kryzysie-2008', cat:'Strategie', date:'2026-11-29', readMin:4,
      title:'GEM w kryzysie 2008: co strategia trzymała, gdy rynek spadał',
      lede:'Wszystkie zmiany aktywa od połowy 2007 do końca 2009 roku i obsunięcia w czterech spadkach rynku na tle funduszu na cały rynek USA.',
      tags:['GEM','obsunięcie','2008'], href:'gem-w-kryzysie-2008.html' },
    { id:'klasyczny-gem-antonacciego', cat:'Strategie', date:'2026-11-29', readMin:5,
      title:'Klasyczny GEM Antonacciego kontra fundusz na cały rynek USA',
      lede:'Wersja z książki: akcje USA, akcje spoza USA i obligacje. Wynik po podatku od 2000 roku i dlaczego tak mocno zależy od okresu.',
      tags:['GEM','Antonacci'], href:'klasyczny-gem-antonacciego.html' },
    { id:'sharpe-ratio', cat:'Metryki', date:'2025-10-01', readMin:8,
      title:'Sharpe Ratio w praktyce — co mówi, czego nie mówi i jak go liczyć',
      lede:'Jeden wskaźnik, który znajdziesz w każdym raporcie funduszu. Tłumaczę wzór, intuicję i granice stosowalności — z przykładami na danych hipotetycznych.',
      tags:['ryzyko','metryki','sharpe'], href:'sharpe-ratio.html' },
  ];

  const strategies = [
    { id:'gem', name:'GEM — Global Equity Momentum', href:'gem.html',
      lede:'Rotacja momentum w stylu Antonacciego z polskim podatkiem Belki.',
      assets:['QQQ','VEIEX','GLD','TLT','SHY','VBMFX'], complexity:'średnia' },
  ];

  window.QRData = { articles, strategies };
})();

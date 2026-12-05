// Symulator to narzędzie: krótki nagłówek i link do wpisu, który tłumaczy strategię.
function GEMExplainer() {
  return (
    <section className="k-wrap k-wide pt-2 sm:pt-4 pb-5 sm:pb-8">
      <h1 className="k-h1">Symulator GEM</h1>
      <p className="mt-2 text-[16px] text-[var(--ink-dim)]">
        Ile zostaje na rękę po kosztach i podatku Belki.{' '}
        <a href="strategia-gem-jak-dziala.html" className="k-link whitespace-nowrap">Jak działa GEM</a>
      </p>
    </section>
  );
}

window.GEMExplainer = GEMExplainer;

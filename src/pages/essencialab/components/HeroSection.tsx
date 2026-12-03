import React, { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { AppStoreBadge } from "../../../components/badges/AppStoreBadge";
import {
  GooglePlayBadge,
  GooglePlayIcon,
} from "../../../components/badges/GooglePlayBadge";
import { useLanguage } from "../LanguageContext";
import { Apple, MessageCircle, Play } from "lucide-react";
import { buildWhatsappLink, trackPixel } from "../../../lib/whatsapp";
import { localizedAsset } from "../../../lib/i18nAssets";
import { isWhatsappVariant } from "../../../lib/trafficSource";
import { buildTrialUrl, refreshTrialHref } from "../../../lib/audience";
import { trackEvent } from "../../../lib/tracking";
import { trackStartTrial } from "../../map/tracking";
import BrandLogo from "../../../components/BrandLogo";

/**
 * Vídeo demo vertical (9:16) dentro de um mockup de smartphone.
 * - autoplay muted loop playsinline preload=metadata
 * - carrega o <source> só quando a seção se aproxima do viewport (IntersectionObserver)
 * - respeita prefers-reduced-motion: sem autoplay, exibe poster + botão de play
 * - vídeo e poster resolvidos por idioma (com fallback -pt)
 */
const DemoVideo = () => {
  const { t, language } = useLanguage();
  const shouldReduceMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [inView, setInView] = useState(false);
  const [playing, setPlaying] = useState(false);

  const posterSrc = localizedAsset("/demo-poster.jpg", language);
  // Dois formatos: HEVC (menor, Safari/iOS — exige tag hvc1) e H.264 como
  // fallback universal para Chrome/Firefox. O browser baixa só o primeiro
  // <source> que sabe decodificar.
  const videoSrcHevc = localizedAsset("/demo-analise-facial.mp4", language);
  const videoSrcH264 = localizedAsset("/demo-analise-facial-h264.mp4", language);

  // Lazy load: só marca inView quando a seção se aproxima
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: "200px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Autoplay quando em view (exceto reduced-motion); recarrega ao trocar de idioma
  useEffect(() => {
    if (inView && !shouldReduceMotion && videoRef.current) {
      videoRef.current.load();
      videoRef.current.play().catch(() => {
        /* autoplay bloqueado — poster + botão de play permanecem */
      });
    }
  }, [inView, shouldReduceMotion, videoSrcHevc]);

  const handleManualPlay = () => {
    videoRef.current?.play().catch(() => {});
  };

  return (
    <div className="text-center">
      <div className="flex flex-col items-center" ref={containerRef}>
        {/* Mockup de smartphone (moldura CSS, sem lib externa) */}
        <div className="relative mx-auto w-[240px] sm:w-[250px]">
          <div className="relative rounded-[2.75rem] border-[12px] border-gray-900 bg-gray-900 shadow-2xl overflow-hidden aspect-[9/19]">
            {/* Notch */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1/3 h-5 bg-gray-900 rounded-b-2xl z-20"></div>

            <video
              ref={videoRef}
              className="w-full h-full object-cover bg-gray-100"
              poster={posterSrc}
              muted
              loop
              playsInline
              preload="metadata"
              onPlay={() => setPlaying(true)}
              onPause={() => setPlaying(false)}
              aria-label={t("hero.videoTitle")}
            >
              {inView && (
                <>
                  <source
                    src={videoSrcHevc}
                    type='video/mp4; codecs="hvc1"'
                  />
                  <source src={videoSrcH264} type="video/mp4" />
                </>
              )}
            </video>

            {/* Overlay de play — visível quando não está tocando
                (reduced-motion ou autoplay bloqueado) */}
            {!playing && (
              <button
                type="button"
                onClick={handleManualPlay}
                className="absolute inset-0 z-10 flex items-center justify-center bg-black/20 hover:bg-black/30 transition-colors"
                aria-label="Reproduzir vídeo"
              >
                <span className="flex items-center justify-center w-16 h-16 rounded-full bg-white/90 shadow-lg">
                  <Play className="w-7 h-7 text-green-700 fill-current ml-1" />
                </span>
              </button>
            )}
          </div>

          {/* Elementos decorativos, coerentes com o design system */}
          <div className="absolute -top-3 -right-3 bg-white rounded-full p-3 shadow-xl border border-green-100">
            <span className="text-2xl">🌿</span>
          </div>
          <div className="absolute -bottom-3 -left-3 bg-white rounded-full p-3 shadow-xl border border-green-100">
            <span className="text-2xl">✨</span>
          </div>
        </div>
      </div>

      {/* Legenda do vídeo: mesma copy de antes, agora logo abaixo do aparelho */}
      <div className="mt-6 lg:mt-5">
        <h2 className="text-lg sm:text-xl text-gray-900">
          {t("hero.videoTitle")}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-gray-600 max-w-md mx-auto">
          {t("hero.videoSubtitle")}
        </p>
      </div>
    </div>
  );
};

// Classes dos botões da dobra. Um só botão cheio (ação principal); o resto é
// contorno, sempre com 44 px de altura mínima para o dedo.
const PRIMARY_CTA =
  "inline-flex w-full sm:w-auto min-h-14 items-center justify-center gap-2 text-center bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-bold text-base sm:text-lg px-4 sm:px-8 py-3 rounded-2xl shadow-lg hover:shadow-xl active:scale-[0.98] transition-all duration-200";
const STORE_BUTTON =
  "inline-flex flex-1 sm:flex-none min-h-11 items-center justify-center gap-2 rounded-xl border border-gray-300 bg-white/70 px-4 py-2 text-sm font-semibold text-gray-900 hover:bg-white transition-colors";
const OUTLINE_BUTTON =
  "inline-flex w-full sm:w-auto min-h-11 items-center justify-center gap-2 rounded-xl border border-green-600 px-4 py-2 text-center text-sm font-semibold text-green-700 hover:bg-white/70 transition-colors";

// Ordem dos blocos no celular: texto+botão, secundários, aparelho, prova.
// Em tela baixa (até 640 px de altura) o aparelho sobe para logo abaixo do
// botão principal. No computador (lg) a ordem não vale: são duas colunas.
const SECONDARY_ORDER = "order-2 [@media(max-height:640px)]:max-lg:order-3";
const PHONE_ORDER =
  "order-3 pt-2 [@media(max-height:640px)]:max-lg:order-2 lg:order-none lg:pt-0";

const HeroSection = () => {
  const { t, audience } = useLanguage();
  // Origem de tráfego lida uma vez na montagem (persiste na sessão)
  const [waVariant] = useState(() => isWhatsappVariant());

  // Botão fixo do celular: aparece quando o botão principal da dobra já saiu
  // por cima da tela e some quando o rodapé entra (para não cobrir os links).
  const primaryCtaRef = useRef<HTMLDivElement>(null);
  const [pastFold, setPastFold] = useState(false);
  const [footerInView, setFooterInView] = useState(false);

  useEffect(() => {
    const el = primaryCtaRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const foldObserver = new IntersectionObserver((entries) => {
      const entry = entries[0];
      setPastFold(!entry.isIntersecting && entry.boundingClientRect.bottom <= 0);
    });
    foldObserver.observe(el);

    const footer = document.querySelector("footer");
    let footerObserver: IntersectionObserver | null = null;
    if (footer) {
      footerObserver = new IntersectionObserver((entries) => {
        setFooterInView(entries[0].isIntersecting);
      });
      footerObserver.observe(footer);
    }
    return () => {
      foldObserver.disconnect();
      footerObserver?.disconnect();
    };
  }, []);

  const showSticky = pastFold && !footerInView;

  const scrollToDownload = () => {
    document
      .getElementById("download")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  // Variante aroma (idiomas com plano Profissional): o CTA de teste leva ao
  // teste no app, pelo mesmo caminho do TrialButton do /map. Nos demais casos
  // (doterra, ou idioma sem plano Profissional), rola até a área de download.
  const trialHref =
    audience === "aroma" && typeof t("pricing.pro") === "object"
      ? buildTrialUrl("home", audience)
      : null;

  // posicao: "hero" (dobra) ou "sticky_mobile" (botão fixo do celular)
  const renderTrialCta = (
    className: string,
    posicao: string = "hero",
    tabIndex?: number,
  ) =>
    trialHref ? (
      <a
        href={trialHref}
        target="_blank"
        rel="noopener"
        tabIndex={tabIndex}
        onPointerDown={(e) => refreshTrialHref(e.currentTarget, "home", audience)}
        onClick={(e) => {
          refreshTrialHref(e.currentTarget, "home", audience);
          trackEvent("click_cta", { posicao }, audience);
          trackStartTrial(posicao, "home", audience);
        }}
        className={className}
      >
        {t("hero.primaryCta")}
      </a>
    ) : (
      <button
        type="button"
        tabIndex={tabIndex}
        onClick={() => {
          trackEvent("click_cta", { posicao }, audience);
          scrollToDownload();
        }}
        className={className}
      >
        {t("hero.primaryCta")}
      </button>
    );

  const handleAppStoreClick = () => {
    trackPixel("InitiateCheckout", { platform: "appstore" });
    trackEvent("click_store", { loja: "app_store" }, audience);
    window.open("https://apps.apple.com/app/id6756675158", "_blank");
  };

  const handleGooglePlayClick = () => {
    trackPixel("InitiateCheckout", { platform: "googleplay" });
    trackEvent("click_store", { loja: "google_play" }, audience);
    window.open(
      "https://play.google.com/store/apps/details?id=com.essencialab.app",
      "_blank",
    );
  };

  const handleWhatsappClick = () => {
    trackPixel("Lead", { source: "whatsapp_hero" });
    trackEvent("click_whatsapp", { posicao: "hero" }, audience);
  };

  const handleStickyWhatsappClick = () => {
    trackPixel("Lead", { source: "whatsapp_sticky_mobile" });
    trackEvent("click_whatsapp", { posicao: "sticky_mobile" }, audience);
  };

  return (
    <section className="relative bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 overflow-hidden">
      {/* Background decorativo com tema natureza */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-10 left-10 w-32 h-32 bg-green-300 rounded-full blur-xl"></div>
        <div className="absolute bottom-20 right-10 w-40 h-40 bg-emerald-200 rounded-full blur-xl"></div>
        <div className="absolute top-1/2 left-1/4 transform -translate-x-1/2 -translate-y-1/2 w-24 h-24 bg-teal-400 rounded-full blur-lg"></div>
      </div>

      <div className="relative z-10 container mx-auto px-4 sm:px-6 lg:px-8 pb-12 md:pb-16">
        <div className="max-w-6xl mx-auto">
          {/* Topo: logo à esquerda, na mesma linha do botão de idioma (que fica
              no canto direito, só no topo da página — ver LanguageSelector) */}
          <div className="flex h-[4.25rem] items-center pr-20 sm:pr-36">
            <BrandLogo size={32} />
          </div>

          {/* Primeira dobra. Sem animação de entrada: título, apoio e botão
              já nascem visíveis. No computador, texto à esquerda e o app à
              direita; no celular, o aparelho vem logo abaixo dos botões. */}
          <div className="grid gap-y-6 pt-1 sm:pt-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-center lg:gap-x-12 lg:pt-0 lg:pb-6 lg:min-h-[min(calc(100vh-4.25rem),44rem)]">
            {/* Coluna de texto. No celular ela se desfaz (contents) e os três
                blocos entram na grade, para o aparelho poder subir de posição
                em tela baixa (até 640 px de altura) e aparecer logo abaixo do
                botão principal. */}
            <div className="contents lg:block">
              <div className="order-1">
              {/* Para quem é (antigo selo) */}
              <p className="text-[0.8125rem] sm:text-sm leading-snug font-medium text-green-700">
                {t("hero.badge")}
              </p>

              {/* Headline Principal */}
              <h1 className="hero-title mt-2.5 sm:mt-3 text-[clamp(1.375rem,6.9vw,2.25rem)] lg:text-[clamp(2.25rem,3vw,2.75rem)] leading-[1.12] tracking-[-0.02em] text-balance text-gray-900">
                {t("hero.title")}
              </h1>

              {/* Apoio */}
              <p className="mt-3 sm:mt-4 text-base sm:text-lg leading-normal sm:leading-relaxed text-gray-600 max-w-xl">
                {t("hero.subtitle")}
              </p>

              {/* Ação principal da dobra — depende da origem de tráfego (?src=wa) */}
              <div ref={primaryCtaRef} className="mt-5 sm:mt-6">
                {waVariant ? (
                  /* Variante Click-to-WhatsApp: WhatsApp primário */
                  <a
                    href={buildWhatsappLink(t("whatsappPrefill"))}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={handleWhatsappClick}
                    data-hero-primary
                    className={PRIMARY_CTA}
                  >
                    <MessageCircle className="w-5 h-5 shrink-0" />
                    {t("hero.whatsappCta")}
                  </a>
                ) : (
                  /* Padrão: teste grátis como único botão cheio */
                  renderTrialCta(PRIMARY_CTA)
                )}
              </div>
            </div>

            {/* Ações secundárias: botões de contorno, 44 px de altura mínima */}
            <div className={`${SECONDARY_ORDER} text-sm text-gray-600 lg:mt-4`}>
              {waVariant ? (
                <>
                  {renderTrialCta(OUTLINE_BUTTON)}
                  {trialHref && (
                    <p className="mt-2">{t("hero.trialRoleHint")}</p>
                  )}
                </>
              ) : (
                <div className="space-y-3">
                  {trialHref && <p>{t("hero.trialRoleHint")}</p>}
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                    <p className="w-full sm:w-auto">
                      {t("hero.storeLinksHint")}
                    </p>
                    <button
                      type="button"
                      onClick={handleAppStoreClick}
                      className={STORE_BUTTON}
                    >
                      <Apple className="w-4 h-4 fill-current" aria-hidden="true" />
                      App Store
                    </button>
                    <button
                      type="button"
                      onClick={handleGooglePlayClick}
                      className={STORE_BUTTON}
                    >
                      <GooglePlayIcon className="w-4 h-4" />
                      Google Play
                    </button>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                    <p className="w-full sm:w-auto">
                      {t("hero.whatsappCtaHint")}
                    </p>
                    <a
                      href={buildWhatsappLink(t("whatsappPrefill"))}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={handleWhatsappClick}
                      className={OUTLINE_BUTTON}
                    >
                      <MessageCircle className="w-4 h-4 shrink-0" />
                      {t("hero.whatsappCta")}
                    </a>
                  </div>
                </div>
              )}
            </div>

            {/* Prova social — "Centenas de consultores e terapeutas" */}
            <p className="order-4 text-center text-sm leading-relaxed text-gray-600 lg:mt-5 lg:max-w-xl lg:border-t lg:border-green-200 lg:pt-4 lg:text-left">
              {t("hero.socialProof")}
            </p>
            </div>

            {/* O produto na dobra: vídeo demo no mockup de smartphone */}
            <div className={PHONE_ORDER}>
              <DemoVideo />
            </div>
          </div>

          <div className="max-w-4xl mx-auto text-center space-y-8 mt-12">
            {/* Área de download — CTA primário de loja (alvo do scroll) */}
            <div
              id="download"
              className="scroll-mt-24 space-y-6 pt-12 border-t border-green-100"
            >
              {/* Badge de Teste Grátis */}
              <div className="bg-gradient-to-r from-orange-100 to-yellow-100 border-2 border-orange-300 rounded-2xl p-6 shadow-lg max-w-lg mx-auto">
                <p className="text-orange-800 font-bold text-xl mb-2">
                  {t("hero.freeTrialBadge")}
                </p>
                <p className="text-orange-700 text-sm">
                  {t("hero.freeTrialSubtitle")}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                <AppStoreBadge onClick={handleAppStoreClick} />
                <GooglePlayBadge onClick={handleGooglePlayClick} />
              </div>

              {/* Alternativa WhatsApp abaixo da loja */}
              <div className="text-center text-sm text-gray-600">
                <p className="mb-1">{t("hero.whatsappCtaHint")}</p>
                <a
                  href={buildWhatsappLink(t("whatsappPrefill"))}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleWhatsappClick}
                  className="inline-flex items-center gap-2 text-green-700 font-semibold underline decoration-green-300 underline-offset-4 hover:text-green-800 transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  {t("hero.whatsappCta")}
                </a>
              </div>

              <div className="text-center space-y-2">
                <p className="text-sm text-gray-700 font-bold">
                  {t("hero.ctaNoTech")}
                </p>
                <p className="text-sm text-gray-600 font-semibold">
                  {t("hero.ctaStartTrial")}
                </p>
                <p className="text-xs text-gray-500">{t("hero.ctaDetails")}</p>
              </div>
            </div>

            {/* Garantias */}
            <div className="flex flex-wrap justify-center gap-6 text-sm text-gray-600">
              <div className="flex items-center gap-2">
                <span className="text-green-500 text-xl">✅</span>
                <span>{t("hero.guarantee1")}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-green-500 text-xl">✅</span>
                <span>{t("hero.guarantee2")}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-green-500 text-xl">✅</span>
                <span>{t("hero.guarantee3")}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Botão fixo no celular: mesma ação principal da dobra, depois que ela
          saiu da tela. Só abaixo de 768 px. */}
      <div
        data-sticky-cta
        aria-hidden={!showSticky}
        className={`md:hidden fixed inset-x-0 bottom-0 z-40 border-t border-green-200 bg-white/95 backdrop-blur-sm px-4 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] shadow-[0_-4px_16px_rgba(15,23,42,0.08)] transition-[transform,visibility] duration-300 motion-reduce:transition-none ${
          showSticky ? "visible translate-y-0" : "invisible translate-y-full"
        }`}
      >
        {waVariant ? (
          <a
            href={buildWhatsappLink(t("whatsappPrefill"))}
            target="_blank"
            rel="noopener noreferrer"
            tabIndex={showSticky ? undefined : -1}
            onClick={handleStickyWhatsappClick}
            className={`${PRIMARY_CTA} min-h-12 shadow-none`}
          >
            <MessageCircle className="w-5 h-5 shrink-0" />
            {t("hero.whatsappCta")}
          </a>
        ) : (
          renderTrialCta(
            `${PRIMARY_CTA} min-h-12 shadow-none`,
            "sticky_mobile",
            showSticky ? undefined : -1,
          )
        )}
      </div>
    </section>
  );
};

export default HeroSection;
export { HeroSection };

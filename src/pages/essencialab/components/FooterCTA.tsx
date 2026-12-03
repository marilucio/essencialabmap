import React, { useState } from "react";
import { motion } from "framer-motion";
import { Sparkles, CheckCircle, MessageCircle } from "lucide-react";
import { AppStoreBadge } from "../../../components/badges/AppStoreBadge";
import { GooglePlayBadge } from "../../../components/badges/GooglePlayBadge";
import { useLanguage } from "../LanguageContext";
import { buildWhatsappLink, trackPixel } from "../../../lib/whatsapp";
import { isWhatsappVariant } from "../../../lib/trafficSource";
import { buildTrialUrl, refreshTrialDestination } from "../../../lib/audience";
import { trackEvent } from "../../../lib/tracking";
import { trackStartTrial } from "../../map/tracking";

const FooterCTA = () => {
  const { t, audience } = useLanguage();
  // Origem de tráfego lida uma vez na montagem (persiste na sessão)
  const [waVariant] = useState(() => isWhatsappVariant());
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
    trackPixel("Lead", { source: "whatsapp_footer" });
    trackEvent("click_whatsapp", { posicao: "final" }, audience);
  };

  const finalBenefits = [
    t('footer.benefit1'),
    t('footer.benefit2'),
    t('footer.benefit3'),
    t('footer.benefit4'),
  ];

  return (
    <>
      <section className="relative bg-gradient-to-br from-green-600 via-emerald-600 to-teal-600 overflow-hidden">
        {/* Background decorativo */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 w-40 h-40 bg-white rounded-full blur-3xl"></div>
          <div className="absolute bottom-10 right-10 w-60 h-60 bg-white rounded-full blur-3xl"></div>
        </div>

        <div className="relative z-10 container mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
          <div className="max-w-4xl mx-auto text-center">
            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm text-white px-4 py-2 rounded-full mb-6"
            >
              <Sparkles className="w-5 h-5" />
              <span className="font-semibold">
                {t('footer.badge')}
              </span>
            </motion.div>

            {/* Título Principal */}
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight"
            >
              {t('footer.title')}
            </motion.h2>

            {/* Subtítulo */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-xl md:text-2xl text-white/90 mb-8 leading-relaxed"
            >
              {t('footer.subtitle')}
            </motion.p>

            {/* Benefícios Finais */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10"
            >
              {finalBenefits.map((benefit, index) => (
                <div
                  key={index}
                  className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20"
                >
                  <CheckCircle className="w-6 h-6 text-white mb-2 mx-auto" />
                  <p className="text-white text-sm font-medium">{benefit}</p>
                </div>
              ))}
            </motion.div>

            {/* CTAs Principais */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="space-y-6"
            >
              {waVariant ? (
                <>
                  {/* Variante Click-to-WhatsApp: WhatsApp primário */}
                  <a
                    href={buildWhatsappLink(t("whatsappPrefill"))}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={handleWhatsappClick}
                    className="inline-flex items-center justify-center gap-2 bg-white text-green-700 hover:bg-green-50 font-bold text-lg sm:text-xl px-8 py-4 rounded-2xl shadow-2xl hover:scale-105 active:scale-95 transition-all duration-300"
                  >
                    <MessageCircle className="w-5 h-5" />
                    {t("hero.whatsappCta")}
                  </a>

                  {/* Loja como alternativa secundária, logo abaixo */}
                  <div className="text-white/90 text-sm space-y-3">
                    <p>{t("hero.whatsappCtaHint")}</p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                      <AppStoreBadge onClick={handleAppStoreClick} />
                      <GooglePlayBadge onClick={handleGooglePlayClick} />
                    </div>
                  </div>
                </>
              ) : (
                <>
                  {/* Variante aroma (idiomas com plano Profissional): teste no
                      app acima dos selos */}
                  {audience === "aroma" && typeof t("pricing.pro") === "object" && (
                    <a
                      href={buildTrialUrl("home", audience)}
                      target="_blank"
                      rel="noopener"
                      onPointerDown={(e) => refreshTrialDestination(e.currentTarget, "home", audience)}
                      onClick={(e) => {
                        refreshTrialDestination(e.currentTarget, "home", audience);
                        trackEvent("click_cta", { posicao: "final" }, audience);
                        trackStartTrial("final", "home", audience);
                      }}
                      className="inline-flex items-center justify-center bg-white text-green-700 hover:bg-green-50 font-bold text-lg sm:text-xl px-8 py-4 rounded-2xl shadow-2xl hover:scale-105 active:scale-95 transition-all duration-300"
                    >
                      {t("hero.primaryCta")}
                    </a>
                  )}
                  {audience === "aroma" && typeof t("pricing.pro") === "object" && (
                    <p className="text-sm text-white/90">{t("hero.trialRoleHint")}</p>
                  )}
                  {/* Padrão: loja primária, WhatsApp secundário */}
                  <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <AppStoreBadge onClick={handleAppStoreClick} />
                    <GooglePlayBadge onClick={handleGooglePlayClick} />
                  </div>

                  <div className="text-white/90 text-sm">
                    <p className="mb-1">{t("hero.whatsappCtaHint")}</p>
                    <a
                      href={buildWhatsappLink(t("whatsappPrefill"))}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={handleWhatsappClick}
                      className="inline-flex items-center gap-2 bg-white/15 hover:bg-white/25 backdrop-blur-sm text-white font-semibold px-5 py-2.5 rounded-xl border border-white/20 transition-colors"
                    >
                      <MessageCircle className="w-4 h-4" />
                      {t("hero.whatsappCta")}
                    </a>
                  </div>
                </>
              )}

              {/* Badge de 7 Dias Grátis */}
              <div className="bg-gradient-to-r from-orange-500 to-orange-600 rounded-2xl p-6 shadow-2xl inline-block">
                <p className="text-white font-bold text-2xl mb-1">
                  {t('footer.freeTrialBadge')}
                </p>
                <p className="text-white/90 text-sm">
                  {t('footer.freeTrialSubtitle')}
                </p>
              </div>

              {/* Garantias Finais */}
              <div className="flex flex-wrap justify-center gap-4 text-white/90 text-sm">
                <div className="flex items-center gap-2">
                  <span className="text-white text-lg">✅</span>
                  <span>{t('footer.guarantee1')}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-white text-lg">✅</span>
                  <span>{t('footer.guarantee2')}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-white text-lg">✅</span>
                  <span>{t('footer.guarantee3')}</span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Footer Legal */}
        <div className="relative z-10 border-t border-white/20 py-8">
          <div className="container mx-auto px-4 text-center text-white/70 text-sm">
            <p>
              {t('footer.copyright')}
            </p>
            <p className="mt-2">{t('footer.rights')}</p>
          </div>
        </div>
      </section>

      {/* Disclaimer Legal */}
      <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 my-0">
        <div className="max-w-4xl mx-auto">
          <p className="text-xs text-gray-700">
            <strong>{t('footer.disclaimerTitle')}</strong> {t('footer.disclaimerText')}
          </p>
        </div>
      </div>

      {/* Footer com Links Obrigatórios */}
      <footer className="bg-gray-900 text-white py-8">
        <div className="max-w-4xl mx-auto px-4">
          <div className="flex flex-wrap justify-center gap-6 mb-6 text-sm">
            <a
              href="/politica-de-privacidade"
              className="text-gray-300 hover:text-white transition-colors underline"
            >
              {t('footer.privacy')}
            </a>
            <a
              href="/termos-de-uso"
              className="text-gray-300 hover:text-white transition-colors underline"
            >
              {t('footer.terms')}
            </a>
            <a
              href="/contato"
              className="text-gray-300 hover:text-white transition-colors underline"
            >
              {t('footer.contact')}
            </a>
            <a
              href="/lgpd"
              className="text-gray-300 hover:text-white transition-colors underline"
            >
              {t('footer.lgpd')}
            </a>
          </div>
          <p className="text-center text-xs text-gray-500">
            {t('footer.copyright')}
          </p>
        </div>
      </footer>
    </>
  );
};

export default FooterCTA;
export { FooterCTA };

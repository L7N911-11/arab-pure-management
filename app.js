(function () {
  "use strict";

  const ADMIN_EMAIL = "admin@arabpure.invalid";
  const config = window.ARABPURE_CONFIG || {};
  const translations = {
    ar: {
      brandEyebrow: "إدارة بهوية واضحة",
      brandTitle: "مساحة واحدة،<br>لإدارة أكثر سلاسة.",
      brandDescription: "واجهة ArabPure Management — أساس هادئ ومنظم، جاهز للأقسام التي ستحددها لاحقًا.",
      secureWorkspace: "مساحة عمل خاصة ومحمية",
      welcomeBack: "أهلًا بك",
      languageSwitch: "English",
      loginEyebrow: "بوابة الإدارة",
      loginTitle: "تسجيل الدخول",
      loginDescription: "أدخل رمز الدخول للوصول إلى مساحة ArabPure Management.",
      accessCodeLabel: "رمز الدخول",
      loginButton: "دخول لوحة الإدارة",
      authorizedOnly: "الدخول مخصص للمصرح لهم فقط",
      allRightsReserved: "جميع الحقوق محفوظة",
      workspace: "مساحة العمل",
      home: "الرئيسية",
      baseReady: "الواجهة الأساسية جاهزة",
      signOut: "تسجيل الخروج",
      managementSystem: "نظام الإدارة",
      foundationStage: "المرحلة التأسيسية",
      hello: "مرحبًا بك في",
      dashboardIntro: "هذه مساحة الإدارة الخاصة بك. سنضيف الأقسام والوظائف حسب متطلباتك عندما تكون جاهزًا.",
      yourWorkspace: "مساحة عملك",
      workspaceReadyTitle: "جاهزة للخطوة التالية",
      emptyTitle: "مساحة الإدارة بانتظار أقسامك",
      emptyDescription: "لم تتم إضافة أي وحدات بعد. أرسل التفاصيل التي تريدها، وسنرتبها هنا بطريقة واضحة وسهلة الاستخدام.",
      builtFor: "صُممت لتكون بسيطة وواضحة",
      loginRequired: "أدخل رمز الدخول أولًا.",
      setupRequired: "يلزم ربط إعدادات Supabase قبل تفعيل تسجيل الدخول.",
      loginFailed: "تعذر تسجيل الدخول. تحقق من الرمز وإعداد حساب الإدارة.",
      loginSuccess: "تم تسجيل الدخول بنجاح.",
      signOutFailed: "تعذر تسجيل الخروج. حاول مرة أخرى.",
      profileLoadFailed: "تعذر تحميل ملف المستخدم. تحقق من إعداد قاعدة البيانات.",
      profileSaveFailed: "تعذر حفظ تفضيل اللغة في قاعدة البيانات.",
      showCode: "إظهار رمز الدخول",
      hideCode: "إخفاء رمز الدخول",
      signingIn: "جارٍ التحقق..."
    },
    en: {
      brandEyebrow: "Administration, thoughtfully designed",
      brandTitle: "One space,<br>for simpler management.",
      brandDescription: "The ArabPure Management foundation — calm, organized, and ready for the sections you define.",
      secureWorkspace: "Private and protected workspace",
      welcomeBack: "Welcome",
      languageSwitch: "العربية",
      loginEyebrow: "Management portal",
      loginTitle: "Sign in",
      loginDescription: "Enter your access code to continue to ArabPure Management.",
      accessCodeLabel: "Access code",
      loginButton: "Enter management",
      authorizedOnly: "Authorized access only",
      allRightsReserved: "All rights reserved",
      workspace: "Workspace",
      home: "Home",
      baseReady: "Foundation is ready",
      signOut: "Sign out",
      managementSystem: "Management system",
      foundationStage: "Foundation stage",
      hello: "Welcome to",
      dashboardIntro: "This is your management workspace. We will add sections and functions based on your requirements when you are ready.",
      yourWorkspace: "Your workspace",
      workspaceReadyTitle: "Ready for the next step",
      emptyTitle: "Your management space is ready for its sections",
      emptyDescription: "No modules have been added yet. Share the details you want, and we will organize them here in a clear, easy-to-use way.",
      builtFor: "Designed to be simple and clear",
      loginRequired: "Enter your access code first.",
      setupRequired: "Connect Supabase settings before enabling sign in.",
      loginFailed: "Sign in failed. Check the code and management account setup.",
      loginSuccess: "Signed in successfully.",
      signOutFailed: "Could not sign out. Please try again.",
      profileLoadFailed: "Could not load the user profile. Check the database setup.",
      profileSaveFailed: "Could not save the language preference to the database.",
      showCode: "Show access code",
      hideCode: "Hide access code",
      signingIn: "Verifying..."
    }
  };

  const loginView = document.getElementById("login-view");
  const dashboardView = document.getElementById("dashboard-view");
  const loginForm = document.getElementById("login-form");
  const accessCode = document.getElementById("access-code");
  const loginMessage = document.getElementById("login-message");
  const loginButton = document.getElementById("login-submit");
  const toast = document.getElementById("toast");
  const revealButton = document.querySelector("[data-reveal-code]");
  const languageButtons = document.querySelectorAll("[data-language-switch]");
  const supabaseReady = Boolean(
    window.supabase &&
    typeof config.supabaseUrl === "string" &&
    config.supabaseUrl.startsWith("https://") &&
    typeof config.supabaseAnonKey === "string" &&
    config.supabaseAnonKey.length > 10
  );
  const supabaseClient = supabaseReady
    ? window.supabase.createClient(config.supabaseUrl, config.supabaseAnonKey, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: false
        }
      })
    : null;

  let language = localStorage.getItem("arabpure-language") === "en" ? "en" : "ar";
  let toastTimer;
  let currentUser = null;
  let loginMessageKey = "";

  function t(key) {
    return translations[language][key] || key;
  }

  function setLanguage(nextLanguage, persistProfile) {
    language = nextLanguage === "en" ? "en" : "ar";
    document.documentElement.lang = language;
    document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
    localStorage.setItem("arabpure-language", language);

    document.querySelectorAll("[data-i18n]").forEach(function (element) {
      const value = t(element.dataset.i18n);
      if (element.dataset.i18n === "brandTitle") {
        element.innerHTML = value;
      } else {
        element.textContent = value;
      }
    });

    document.querySelectorAll("[data-language-switch]").forEach(function (button) {
      button.setAttribute("aria-label", language === "ar" ? "Switch language" : "تغيير اللغة");
    });

    if (loginMessageKey) {
      loginMessage.textContent = t(loginMessageKey);
    }

    if (revealButton) {
      revealButton.setAttribute("aria-label", accessCode.type === "password" ? t("showCode") : t("hideCode"));
    }

    updateDate();

    if (persistProfile && currentUser && supabaseClient) {
      saveLanguagePreference();
    }
  }

  function updateDate() {
    const dateElement = document.querySelector("[data-current-date]");
    if (!dateElement) {
      return;
    }

    const locale = language === "ar" ? "ar-SA" : "en-US";
    dateElement.textContent = new Intl.DateTimeFormat(locale, {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric"
    }).format(new Date());
  }

  function showToast(message) {
    window.clearTimeout(toastTimer);
    toast.textContent = message;
    toast.classList.add("is-visible");
    toastTimer = window.setTimeout(function () {
      toast.classList.remove("is-visible");
    }, 3300);
  }

  function showLoginMessage(messageKey, isSuccess, isInvalid) {
    loginMessageKey = messageKey || "";
    loginMessage.textContent = loginMessageKey ? t(loginMessageKey) : "";
    loginMessage.classList.toggle("is-success", Boolean(isSuccess));
    accessCode.setAttribute("aria-invalid", isInvalid ? "true" : "false");
  }

  function showDashboard(session) {
    if (!session) {
      currentUser = null;
      dashboardView.hidden = true;
      loginView.hidden = false;
      return;
    }

    currentUser = session.user;
    loginView.hidden = true;
    dashboardView.hidden = false;
    const emailName = session.user.email ? session.user.email.split("@")[0] : "ArabPure";
    document.querySelector("[data-user-name]").textContent = emailName;
    document.querySelector(".user-avatar").textContent = (emailName.charAt(0) || "A").toUpperCase();
    updateDate();
  }

  async function loadProfile(user) {
    try {
      const result = await supabaseClient
        .from("profiles")
        .select("display_name, preferred_language")
        .eq("id", user.id)
        .maybeSingle();

      if (result.error || !result.data) {
        showToast(t("profileLoadFailed"));
        return;
      }

      document.querySelector("[data-user-name]").textContent = result.data.display_name || "ArabPure";
      if (result.data.preferred_language !== language) {
        setLanguage(result.data.preferred_language, false);
      }
    } catch (_error) {
      showToast(t("profileLoadFailed"));
    }
  }

  async function saveLanguagePreference() {
    try {
      const result = await supabaseClient
        .from("profiles")
        .update({ preferred_language: language })
        .eq("id", currentUser.id);

      if (result.error) {
        showToast(t("profileSaveFailed"));
      }
    } catch (_error) {
      showToast(t("profileSaveFailed"));
    }
  }

  async function signIn(event) {
    event.preventDefault();
    showLoginMessage("");

    const code = accessCode.value.trim();
    if (!code) {
      showLoginMessage("loginRequired", false, true);
      accessCode.focus();
      return;
    }

    if (!supabaseClient) {
      showLoginMessage("setupRequired");
      return;
    }

    loginButton.disabled = true;
    const buttonLabel = loginButton.querySelector("[data-i18n]");
    const originalLabel = buttonLabel.textContent;
    buttonLabel.textContent = t("signingIn");

    try {
      const result = await supabaseClient.auth.signInWithPassword({
        email: ADMIN_EMAIL,
        password: code
      });

      if (result.error || !result.data.session) {
        showLoginMessage("loginFailed", false, true);
        return;
      }

      accessCode.value = "";
      showLoginMessage("");
      showDashboard(result.data.session);
      showToast(t("loginSuccess"));
      void loadProfile(result.data.user);
    } catch (_error) {
      showLoginMessage("loginFailed", false, true);
    } finally {
      loginButton.disabled = false;
      buttonLabel.textContent = originalLabel;
    }
  }

  async function signOut() {
    try {
      const result = await supabaseClient.auth.signOut();
      if (result.error) {
        showToast(t("signOutFailed"));
        return;
      }

      accessCode.value = "";
      showLoginMessage("");
      showDashboard(null);
    } catch (_error) {
      showToast(t("signOutFailed"));
    }
  }

  loginForm.addEventListener("submit", signIn);

  revealButton.addEventListener("click", function () {
    const shouldReveal = accessCode.type === "password";
    accessCode.type = shouldReveal ? "text" : "password";
    revealButton.setAttribute("aria-label", shouldReveal ? t("hideCode") : t("showCode"));
  });

  languageButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      setLanguage(language === "ar" ? "en" : "ar", Boolean(currentUser));
    });
  });

  document.querySelector("[data-sign-out]").addEventListener("click", signOut);

  document.querySelectorAll("[data-current-year]").forEach(function (element) {
    element.textContent = String(new Date().getFullYear());
  });

  setLanguage(language, false);

  if (!supabaseClient) {
    showLoginMessage("setupRequired");
  } else {
    supabaseClient.auth.getSession().then(function (result) {
      if (result.error) {
        showLoginMessage("setupRequired");
        return;
      }

      showDashboard(result.data.session);
      if (result.data.session) {
        void loadProfile(result.data.session.user);
      }
    }).catch(function (_error) {
      showLoginMessage("setupRequired");
    });

    supabaseClient.auth.onAuthStateChange(function (_event, session) {
      showDashboard(session);
    });
  }
})();

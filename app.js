(function () {
  "use strict";

  const ADMIN_EMAIL = "arabpure-admin@arabpure.invalid";
  const ACCESS_CODE_LENGTH = 8;
  const DEFAULT_DISPLAY_NAME = "مدير عرب بيور";
  const config = window.ARABPURE_CONFIG || {};
  const translations = {
    loginRequired: "أدخل رمز الدخول أولًا.",
    setupRequired: "يلزم ربط إعدادات Supabase قبل تفعيل تسجيل الدخول.",
    loginFailed: "تعذر تسجيل الدخول. تحقق من الرمز وإعداد حساب الإدارة.",
    loginSuccess: "تم تسجيل الدخول بنجاح.",
    signOutFailed: "تعذر تسجيل الخروج. حاول مرة أخرى.",
    profileLoadFailed: "تعذر تحميل ملف المستخدم. تحقق من إعداد قاعدة البيانات.",
    showCode: "إظهار الرمز",
    hideCode: "إخفاء الرمز",
    signingIn: "جارٍ التحقق..."
  };

  const loginView = document.getElementById("login-view");
  const dashboardView = document.getElementById("dashboard-view");
  const loginForm = document.getElementById("login-form");
  const accessCode = document.getElementById("access-code");
  const loginMessage = document.getElementById("login-message");
  const loginButton = document.getElementById("login-submit");
  const toast = document.getElementById("toast");
  const revealButton = document.querySelector("[data-reveal-code]");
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

  let toastTimer;
  let loginMessageKey = "";

  function t(key) {
    return translations[key] || key;
  }

  function updateDate() {
    const dateElement = document.querySelector("[data-current-date]");
    if (!dateElement) {
      return;
    }

    dateElement.textContent = new Intl.DateTimeFormat("ar-SA", {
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
      dashboardView.hidden = true;
      loginView.hidden = false;
      return;
    }

    loginView.hidden = true;
    dashboardView.hidden = false;
    document.querySelector("[data-user-name]").textContent = DEFAULT_DISPLAY_NAME;
    document.querySelector(".user-avatar").textContent = "ع";
    updateDate();
  }

  async function loadProfile(user) {
    try {
      const result = await supabaseClient
        .from("profiles")
        .select("display_name")
        .eq("id", user.id)
        .maybeSingle();

      if (result.error || !result.data) {
        showToast(t("profileLoadFailed"));
        return;
      }

      document.querySelector("[data-user-name]").textContent =
        result.data.display_name && result.data.display_name !== "ArabPure Admin"
          ? result.data.display_name
          : DEFAULT_DISPLAY_NAME;
    } catch (_error) {
      showToast(t("profileLoadFailed"));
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
  accessCode.addEventListener("input", function () {
    if (accessCode.value.trim().length === ACCESS_CODE_LENGTH && !loginButton.disabled) {
      loginForm.requestSubmit();
    }
  });

  revealButton.addEventListener("click", function () {
    const shouldReveal = accessCode.type === "password";
    accessCode.type = shouldReveal ? "text" : "password";
    revealButton.setAttribute("aria-label", shouldReveal ? t("hideCode") : t("showCode"));
  });

  document.querySelector("[data-sign-out]").addEventListener("click", signOut);

  document.documentElement.lang = "ar";
  document.documentElement.dir = "rtl";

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

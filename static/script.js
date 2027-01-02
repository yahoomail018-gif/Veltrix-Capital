(() => {
if (window.veltrixSharedScriptLoaded) return;
window.veltrixSharedScriptLoaded = true;

const isHomePage = window.location.pathname === "/" || window.location.pathname === "/index.html";
const isAdminPage = /\/admin(?:\.html)?$/.test(window.location.pathname);

// Language preferences stay in this browser; no preference is sent to the server.
const translations = {
  es: {
    "Select language": "Seleccionar idioma", "Plans": "Planes", "Calculator": "Calculadora",
    "How It Works": "Cómo funciona", "Menu": "Menú", "Login": "Iniciar sesión",
    "Get Started": "Comenzar", "Back to Home": "Volver al inicio", "Sign Out": "Cerrar sesión",
    "Grow Your Digital Assets With Structured Daily Returns": "Haz crecer tus activos digitales con rendimientos diarios estructurados",
    "Start Investing ($100 Min)": "Empieza a invertir (mínimo $100)", "Calculate Earnings": "Calcular ganancias",
    "Tier Snapshot": "Resumen de niveles", "How Your Money Makes Profit": "Cómo genera ganancias tu dinero",
    "Choose Standard": "Elegir Standard", "Choose Pro": "Elegir Pro", "Choose VIP": "Elegir VIP",
    "Welcome Back": "Te damos la bienvenida", "Welcome,": "Te damos la bienvenida,",
    "Sign in to manage your Standard, Pro, or VIP investments.": "Inicia sesión para gestionar tus inversiones Standard, Pro o VIP.",
    "Email Address or Phone Number": "Correo electrónico o número de teléfono",
    "Enter email address or phone number": "Introduce tu correo electrónico o número de teléfono",
    "Password": "Contraseña", "Forgot Password?": "¿Olvidaste tu contraseña?",
    "Enter your password": "Introduce tu contraseña", "Show": "Mostrar", "Hide": "Ocultar",
    "Sign In to Dashboard": "Iniciar sesión en el panel", "New to Veltrix Capital?": "¿Nuevo en Veltrix Capital?",
    "Create an Account": "Crear una cuenta", "Create Investor Account": "Crear cuenta de inversor",
    "Full Name": "Nombre completo", "Email Address": "Correo electrónico",
    "Phone Number": "Número de teléfono", "Country": "País", "Preferred Tier": "Nivel preferido",
    "Confirm Password": "Confirmar contraseña", "Create Account": "Crear cuenta",
    "Already have an account?": "¿Ya tienes una cuenta?", "Sign In": "Iniciar sesión",
    "Deposit": "Depósito", "Withdrawal": "Retiro", "Support": "Soporte", "Profile": "Perfil",
    "Alerts": "Alertas", "Dashboard": "Panel", "Available Balance": "Saldo disponible",
    "Total Invested": "Total invertido", "Accumulated Profit": "Ganancias acumuladas",
    "Profit Unlock Status": "Estado de desbloqueo de ganancias",
    "Active Plans & Withdrawal Schedule": "Planes activos y calendario de retiros",
    "Make a Deposit": "Realizar un depósito", "Select Payment Network": "Seleccionar red de pago",
    "Copy Address": "Copiar dirección", "Copy Amount": "Copiar importe",
    "Submit Deposit": "Enviar depósito", "Plan Tier & Lock Rules": "Nivel del plan y reglas de bloqueo",
    "Recent Deposits": "Depósitos recientes", "Request a Withdrawal": "Solicitar un retiro",
    "Withdrawal Request History": "Historial de solicitudes de retiro", "Edit Profile & Payout Details": "Editar perfil y datos de pago",
    "Save Profile Changes": "Guardar cambios del perfil", "Live Support": "Soporte en vivo",
    "Refresh": "Actualizar", "Message": "Mensaje", "Send message": "Enviar mensaje",
    "How can we help?": "¿Cómo podemos ayudarte?", "View Alerts": "Ver alertas",
    "Mark All as Read": "Marcar todo como leído", "Profit Calculator": "Calculadora de ganancias",
    "Investment Amount (USD $)": "Importe de inversión (USD $)", "Select Plan Tier": "Seleccionar nivel del plan",
    "Selected Plan": "Plan seleccionado", "Daily Profit": "Ganancia diaria",
    "Weekly Profit (7d)": "Ganancia semanal (7 días)", "Monthly Profit (30d)": "Ganancia mensual (30 días)",
    "Investment Plans": "Planes de inversión", "Admin Portal": "Portal de administración",
  },
  fr: {
    "Select language": "Choisir la langue", "Plans": "Offres", "Calculator": "Calculateur",
    "How It Works": "Fonctionnement", "Menu": "Menu", "Login": "Connexion",
    "Get Started": "Commencer", "Back to Home": "Retour à l’accueil", "Sign Out": "Déconnexion",
    "Grow Your Digital Assets With Structured Daily Returns": "Faites fructifier vos actifs numériques grâce à des rendements quotidiens structurés",
    "Start Investing ($100 Min)": "Commencer à investir (minimum 100 $)", "Calculate Earnings": "Calculer les gains",
    "Tier Snapshot": "Aperçu des niveaux", "How Your Money Makes Profit": "Comment votre argent génère des bénéfices",
    "Choose Standard": "Choisir Standard", "Choose Pro": "Choisir Pro", "Choose VIP": "Choisir VIP",
    "Welcome Back": "Bon retour", "Welcome,": "Bienvenue,",
    "Sign in to manage your Standard, Pro, or VIP investments.": "Connectez-vous pour gérer vos investissements Standard, Pro ou VIP.",
    "Email Address or Phone Number": "Adresse e-mail ou numéro de téléphone",
    "Enter email address or phone number": "Saisissez votre adresse e-mail ou numéro de téléphone",
    "Password": "Mot de passe", "Forgot Password?": "Mot de passe oublié ?",
    "Enter your password": "Saisissez votre mot de passe", "Show": "Afficher", "Hide": "Masquer",
    "Sign In to Dashboard": "Se connecter au tableau de bord", "New to Veltrix Capital?": "Nouveau chez Veltrix Capital ?",
    "Create an Account": "Créer un compte", "Create Investor Account": "Créer un compte investisseur",
    "Full Name": "Nom complet", "Email Address": "Adresse e-mail", "Phone Number": "Numéro de téléphone",
    "Country": "Pays", "Preferred Tier": "Niveau préféré", "Confirm Password": "Confirmer le mot de passe",
    "Create Account": "Créer un compte", "Already have an account?": "Vous avez déjà un compte ?",
    "Sign In": "Se connecter", "Deposit": "Dépôt", "Withdrawal": "Retrait", "Support": "Assistance",
    "Profile": "Profil", "Alerts": "Alertes", "Dashboard": "Tableau de bord",
    "Available Balance": "Solde disponible", "Total Invested": "Total investi",
    "Accumulated Profit": "Bénéfices cumulés", "Profit Unlock Status": "État du déblocage des bénéfices",
    "Active Plans & Withdrawal Schedule": "Plans actifs et calendrier des retraits",
    "Make a Deposit": "Effectuer un dépôt", "Select Payment Network": "Choisir le réseau de paiement",
    "Copy Address": "Copier l’adresse", "Copy Amount": "Copier le montant", "Submit Deposit": "Envoyer le dépôt",
    "Plan Tier & Lock Rules": "Niveau du plan et règles de blocage", "Recent Deposits": "Dépôts récents",
    "Request a Withdrawal": "Demander un retrait", "Withdrawal Request History": "Historique des demandes de retrait",
    "Edit Profile & Payout Details": "Modifier le profil et les coordonnées de paiement",
    "Save Profile Changes": "Enregistrer les modifications", "Live Support": "Assistance en direct",
    "Refresh": "Actualiser", "Message": "Message", "Send message": "Envoyer le message",
    "How can we help?": "Comment pouvons-nous vous aider ?", "View Alerts": "Voir les alertes",
    "Mark All as Read": "Tout marquer comme lu", "Profit Calculator": "Calculateur de bénéfices",
    "Investment Amount (USD $)": "Montant de l’investissement (USD $)", "Select Plan Tier": "Choisir le niveau du plan",
    "Selected Plan": "Plan sélectionné", "Daily Profit": "Bénéfice quotidien",
    "Weekly Profit (7d)": "Bénéfice hebdomadaire (7 j)", "Monthly Profit (30d)": "Bénéfice mensuel (30 j)",
    "Investment Plans": "Plans d’investissement", "Admin Portal": "Portail administrateur",
  },
  de: {
    "Select language": "Sprache auswählen", "Plans": "Angebote", "Calculator": "Rechner",
    "How It Works": "So funktioniert es", "Menu": "Menü", "Login": "Anmelden",
    "Get Started": "Loslegen", "Back to Home": "Zurück zur Startseite", "Sign Out": "Abmelden",
    "Grow Your Digital Assets With Structured Daily Returns": "Vermehre deine digitalen Vermögenswerte mit strukturierten täglichen Renditen",
    "Start Investing ($100 Min)": "Jetzt investieren (mindestens 100 $)", "Calculate Earnings": "Erträge berechnen",
    "Tier Snapshot": "Stufenübersicht", "How Your Money Makes Profit": "So erzielt dein Geld Gewinne",
    "Choose Standard": "Standard wählen", "Choose Pro": "Pro wählen", "Choose VIP": "VIP wählen",
    "Welcome Back": "Willkommen zurück", "Welcome,": "Willkommen,",
    "Sign in to manage your Standard, Pro, or VIP investments.": "Melde dich an, um deine Standard-, Pro- oder VIP-Anlagen zu verwalten.",
    "Email Address or Phone Number": "E-Mail-Adresse oder Telefonnummer",
    "Enter email address or phone number": "E-Mail-Adresse oder Telefonnummer eingeben",
    "Password": "Passwort", "Forgot Password?": "Passwort vergessen?",
    "Enter your password": "Passwort eingeben", "Show": "Anzeigen", "Hide": "Ausblenden",
    "Sign In to Dashboard": "Im Dashboard anmelden", "New to Veltrix Capital?": "Neu bei Veltrix Capital?",
    "Create an Account": "Konto erstellen", "Create Investor Account": "Anlegerkonto erstellen",
    "Full Name": "Vollständiger Name", "Email Address": "E-Mail-Adresse", "Phone Number": "Telefonnummer",
    "Country": "Land", "Preferred Tier": "Bevorzugte Stufe", "Confirm Password": "Passwort bestätigen",
    "Create Account": "Konto erstellen", "Already have an account?": "Du hast bereits ein Konto?",
    "Sign In": "Anmelden", "Deposit": "Einzahlung", "Withdrawal": "Auszahlung", "Support": "Support",
    "Profile": "Profil", "Alerts": "Benachrichtigungen", "Dashboard": "Dashboard",
    "Available Balance": "Verfügbares Guthaben", "Total Invested": "Insgesamt investiert",
    "Accumulated Profit": "Aufgelaufener Gewinn", "Profit Unlock Status": "Status der Gewinnfreigabe",
    "Active Plans & Withdrawal Schedule": "Aktive Pläne und Auszahlungsplan",
    "Make a Deposit": "Einzahlung vornehmen", "Select Payment Network": "Zahlungsnetzwerk auswählen",
    "Copy Address": "Adresse kopieren", "Copy Amount": "Betrag kopieren", "Submit Deposit": "Einzahlung senden",
    "Plan Tier & Lock Rules": "Planstufe und Sperrregeln", "Recent Deposits": "Letzte Einzahlungen",
    "Request a Withdrawal": "Auszahlung beantragen", "Withdrawal Request History": "Auszahlungsverlauf",
    "Edit Profile & Payout Details": "Profil und Auszahlungsdaten bearbeiten",
    "Save Profile Changes": "Profiländerungen speichern", "Live Support": "Live-Support",
    "Refresh": "Aktualisieren", "Message": "Nachricht", "Send message": "Nachricht senden",
    "How can we help?": "Wie können wir helfen?", "View Alerts": "Benachrichtigungen ansehen",
    "Mark All as Read": "Alle als gelesen markieren", "Profit Calculator": "Gewinnrechner",
    "Investment Amount (USD $)": "Anlagebetrag (USD $)", "Select Plan Tier": "Planstufe auswählen",
    "Selected Plan": "Ausgewählter Plan", "Daily Profit": "Täglicher Gewinn",
    "Weekly Profit (7d)": "Wöchentlicher Gewinn (7 Tage)", "Monthly Profit (30d)": "Monatlicher Gewinn (30 Tage)",
    "Investment Plans": "Anlagepläne", "Admin Portal": "Admin-Portal",
  },
  pl: {
    "Select language": "Wybierz język", "Plans": "Plany", "Calculator": "Kalkulator",
    "How It Works": "Jak to działa", "Menu": "Menu", "Login": "Zaloguj się",
    "Get Started": "Rozpocznij", "Back to Home": "Wróć na stronę główną", "Sign Out": "Wyloguj się",
    "Grow Your Digital Assets With Structured Daily Returns": "Pomnażaj swoje cyfrowe aktywa dzięki zaplanowanym codziennym zwrotom",
    "Start Investing ($100 Min)": "Zacznij inwestować (minimum 100 $)", "Calculate Earnings": "Oblicz zyski",
    "Tier Snapshot": "Przegląd poziomów", "How Your Money Makes Profit": "Jak Twoje pieniądze generują zysk",
    "Choose Standard": "Wybierz Standard", "Choose Pro": "Wybierz Pro", "Choose VIP": "Wybierz VIP",
    "Welcome Back": "Witamy ponownie", "Welcome,": "Witaj,",
    "Sign in to manage your Standard, Pro, or VIP investments.": "Zaloguj się, aby zarządzać inwestycjami Standard, Pro lub VIP.",
    "Email Address or Phone Number": "Adres e-mail lub numer telefonu",
    "Enter email address or phone number": "Wpisz adres e-mail lub numer telefonu",
    "Password": "Hasło", "Forgot Password?": "Nie pamiętasz hasła?",
    "Enter your password": "Wpisz hasło", "Show": "Pokaż", "Hide": "Ukryj",
    "Sign In to Dashboard": "Zaloguj do panelu", "New to Veltrix Capital?": "Nowy w Veltrix Capital?",
    "Create an Account": "Utwórz konto", "Create Investor Account": "Utwórz konto inwestora",
    "Full Name": "Imię i nazwisko", "Email Address": "Adres e-mail", "Phone Number": "Numer telefonu",
    "Country": "Kraj", "Preferred Tier": "Preferowany poziom", "Confirm Password": "Potwierdź hasło",
    "Create Account": "Utwórz konto", "Already have an account?": "Masz już konto?",
    "Sign In": "Zaloguj się", "Deposit": "Wpłata", "Withdrawal": "Wypłata", "Support": "Pomoc",
    "Profile": "Profil", "Alerts": "Alerty", "Dashboard": "Panel",
    "Available Balance": "Dostępne saldo", "Total Invested": "Łącznie zainwestowano",
    "Accumulated Profit": "Zgromadzony zysk", "Profit Unlock Status": "Status odblokowania zysku",
    "Active Plans & Withdrawal Schedule": "Aktywne plany i harmonogram wypłat",
    "Make a Deposit": "Dokonaj wpłaty", "Select Payment Network": "Wybierz sieć płatności",
    "Copy Address": "Kopiuj adres", "Copy Amount": "Kopiuj kwotę", "Submit Deposit": "Wyślij wpłatę",
    "Plan Tier & Lock Rules": "Poziom planu i zasady blokady", "Recent Deposits": "Ostatnie wpłaty",
    "Request a Withdrawal": "Złóż wniosek o wypłatę", "Withdrawal Request History": "Historia wypłat",
    "Edit Profile & Payout Details": "Edytuj profil i dane wypłat",
    "Save Profile Changes": "Zapisz zmiany profilu", "Live Support": "Pomoc na żywo",
    "Refresh": "Odśwież", "Message": "Wiadomość", "Send message": "Wyślij wiadomość",
    "How can we help?": "Jak możemy pomóc?", "View Alerts": "Zobacz alerty",
    "Mark All as Read": "Oznacz wszystko jako przeczytane", "Profit Calculator": "Kalkulator zysków",
    "Investment Amount (USD $)": "Kwota inwestycji (USD $)", "Select Plan Tier": "Wybierz poziom planu",
    "Selected Plan": "Wybrany plan", "Daily Profit": "Zysk dzienny",
    "Weekly Profit (7d)": "Zysk tygodniowy (7 dni)", "Monthly Profit (30d)": "Zysk miesięczny (30 dni)",
    "Investment Plans": "Plany inwestycyjne", "Admin Portal": "Panel administratora",
  },
  uk: {
    "Select language": "Виберіть мову", "Plans": "Плани", "Calculator": "Калькулятор",
    "How It Works": "Як це працює", "Menu": "Меню", "Login": "Увійти",
    "Get Started": "Почати", "Back to Home": "На головну", "Sign Out": "Вийти",
    "Grow Your Digital Assets With Structured Daily Returns": "Збільшуйте цифрові активи завдяки структурованому щоденному доходу",
    "Start Investing ($100 Min)": "Почати інвестувати (мінімум $100)", "Calculate Earnings": "Розрахувати прибуток",
    "Tier Snapshot": "Огляд рівнів", "How Your Money Makes Profit": "Як ваші кошти приносять прибуток",
    "Choose Standard": "Обрати Standard", "Choose Pro": "Обрати Pro", "Choose VIP": "Обрати VIP",
    "Welcome Back": "З поверненням", "Welcome,": "Вітаємо,",
    "Sign in to manage your Standard, Pro, or VIP investments.": "Увійдіть, щоб керувати інвестиціями Standard, Pro або VIP.",
    "Email Address or Phone Number": "Електронна пошта або номер телефону",
    "Enter email address or phone number": "Введіть електронну пошту або номер телефону",
    "Password": "Пароль", "Forgot Password?": "Забули пароль?",
    "Enter your password": "Введіть пароль", "Show": "Показати", "Hide": "Приховати",
    "Sign In to Dashboard": "Увійти до панелі", "New to Veltrix Capital?": "Вперше у Veltrix Capital?",
    "Create an Account": "Створити обліковий запис", "Create Investor Account": "Створити обліковий запис інвестора",
    "Full Name": "Повне ім’я", "Email Address": "Електронна пошта", "Phone Number": "Номер телефону",
    "Country": "Країна", "Preferred Tier": "Бажаний рівень", "Confirm Password": "Підтвердьте пароль",
    "Create Account": "Створити обліковий запис", "Already have an account?": "Вже маєте обліковий запис?",
    "Sign In": "Увійти", "Deposit": "Депозит", "Withdrawal": "Виведення", "Support": "Підтримка",
    "Profile": "Профіль", "Alerts": "Сповіщення", "Dashboard": "Панель",
    "Available Balance": "Доступний баланс", "Total Invested": "Усього інвестовано",
    "Accumulated Profit": "Накопичений прибуток", "Profit Unlock Status": "Стан розблокування прибутку",
    "Active Plans & Withdrawal Schedule": "Активні плани та графік виведення",
    "Make a Deposit": "Зробити депозит", "Select Payment Network": "Виберіть платіжну мережу",
    "Copy Address": "Копіювати адресу", "Copy Amount": "Копіювати суму", "Submit Deposit": "Надіслати депозит",
    "Plan Tier & Lock Rules": "Рівень плану та правила блокування", "Recent Deposits": "Останні депозити",
    "Request a Withdrawal": "Подати запит на виведення", "Withdrawal Request History": "Історія запитів на виведення",
    "Edit Profile & Payout Details": "Редагувати профіль і платіжні дані",
    "Save Profile Changes": "Зберегти зміни профілю", "Live Support": "Онлайн-підтримка",
    "Refresh": "Оновити", "Message": "Повідомлення", "Send message": "Надіслати повідомлення",
    "How can we help?": "Чим ми можемо допомогти?", "View Alerts": "Переглянути сповіщення",
    "Mark All as Read": "Позначити все як прочитане", "Profit Calculator": "Калькулятор прибутку",
    "Investment Amount (USD $)": "Сума інвестиції (USD $)", "Select Plan Tier": "Виберіть рівень плану",
    "Selected Plan": "Вибраний план", "Daily Profit": "Денний прибуток",
    "Weekly Profit (7d)": "Тижневий прибуток (7 днів)", "Monthly Profit (30d)": "Місячний прибуток (30 днів)",
    "Investment Plans": "Інвестиційні плани", "Admin Portal": "Портал адміністратора",
  },
  ru: {
    "Select language": "Выберите язык", "Plans": "Планы", "Calculator": "Калькулятор",
    "How It Works": "Как это работает", "Menu": "Меню", "Login": "Войти",
    "Get Started": "Начать", "Back to Home": "На главную", "Sign Out": "Выйти",
    "Grow Your Digital Assets With Structured Daily Returns": "Увеличивайте цифровые активы благодаря структурированному ежедневному доходу",
    "Start Investing ($100 Min)": "Начать инвестировать (минимум $100)", "Calculate Earnings": "Рассчитать доход",
    "Tier Snapshot": "Обзор уровней", "How Your Money Makes Profit": "Как ваши средства приносят прибыль",
    "Choose Standard": "Выбрать Standard", "Choose Pro": "Выбрать Pro", "Choose VIP": "Выбрать VIP",
    "Welcome Back": "С возвращением", "Welcome,": "Добро пожаловать,",
    "Sign in to manage your Standard, Pro, or VIP investments.": "Войдите, чтобы управлять инвестициями Standard, Pro или VIP.",
    "Email Address or Phone Number": "Электронная почта или номер телефона",
    "Enter email address or phone number": "Введите электронную почту или номер телефона",
    "Password": "Пароль", "Forgot Password?": "Забыли пароль?",
    "Enter your password": "Введите пароль", "Show": "Показать", "Hide": "Скрыть",
    "Sign In to Dashboard": "Войти в панель", "New to Veltrix Capital?": "Впервые в Veltrix Capital?",
    "Create an Account": "Создать аккаунт", "Create Investor Account": "Создать аккаунт инвестора",
    "Full Name": "Полное имя", "Email Address": "Электронная почта", "Phone Number": "Номер телефона",
    "Country": "Страна", "Preferred Tier": "Предпочитаемый уровень", "Confirm Password": "Подтвердите пароль",
    "Create Account": "Создать аккаунт", "Already have an account?": "Уже есть аккаунт?",
    "Sign In": "Войти", "Deposit": "Пополнение", "Withdrawal": "Вывод средств", "Support": "Поддержка",
    "Profile": "Профиль", "Alerts": "Уведомления", "Dashboard": "Панель",
    "Available Balance": "Доступный баланс", "Total Invested": "Всего инвестировано",
    "Accumulated Profit": "Накопленная прибыль", "Profit Unlock Status": "Статус разблокировки прибыли",
    "Active Plans & Withdrawal Schedule": "Активные планы и график вывода",
    "Make a Deposit": "Пополнить счёт", "Select Payment Network": "Выберите платёжную сеть",
    "Copy Address": "Скопировать адрес", "Copy Amount": "Скопировать сумму", "Submit Deposit": "Отправить пополнение",
    "Plan Tier & Lock Rules": "Уровень плана и правила блокировки", "Recent Deposits": "Последние пополнения",
    "Request a Withdrawal": "Запросить вывод", "Withdrawal Request History": "История запросов на вывод",
    "Edit Profile & Payout Details": "Изменить профиль и платёжные данные",
    "Save Profile Changes": "Сохранить изменения профиля", "Live Support": "Онлайн-поддержка",
    "Refresh": "Обновить", "Message": "Сообщение", "Send message": "Отправить сообщение",
    "How can we help?": "Чем мы можем помочь?", "View Alerts": "Посмотреть уведомления",
    "Mark All as Read": "Отметить всё как прочитанное", "Profit Calculator": "Калькулятор прибыли",
    "Investment Amount (USD $)": "Сумма инвестиции (USD $)", "Select Plan Tier": "Выберите уровень плана",
    "Selected Plan": "Выбранный план", "Daily Profit": "Ежедневная прибыль",
    "Weekly Profit (7d)": "Прибыль за неделю (7 дн.)", "Monthly Profit (30d)": "Прибыль за месяц (30 дн.)",
    "Investment Plans": "Инвестиционные планы", "Admin Portal": "Портал администратора",
  },
  pt: {
    "Select language": "Selecionar idioma", "Plans": "Planos", "Calculator": "Calculadora",
    "How It Works": "Como funciona", "Menu": "Menu", "Login": "Entrar",
    "Get Started": "Começar", "Back to Home": "Voltar ao início", "Sign Out": "Sair",
    "Grow Your Digital Assets With Structured Daily Returns": "Aumente seus ativos digitais com retornos diários estruturados",
    "Start Investing ($100 Min)": "Comece a investir (mínimo de $100)", "Calculate Earnings": "Calcular ganhos",
    "Tier Snapshot": "Resumo dos níveis", "How Your Money Makes Profit": "Como seu dinheiro gera lucro",
    "Choose Standard": "Escolher Standard", "Choose Pro": "Escolher Pro", "Choose VIP": "Escolher VIP",
    "Welcome Back": "Boas-vindas de volta", "Welcome,": "Boas-vindas,",
    "Sign in to manage your Standard, Pro, or VIP investments.": "Entre para gerenciar seus investimentos Standard, Pro ou VIP.",
    "Email Address or Phone Number": "E-mail ou número de telefone",
    "Enter email address or phone number": "Digite seu e-mail ou número de telefone",
    "Password": "Senha", "Forgot Password?": "Esqueceu a senha?",
    "Enter your password": "Digite sua senha", "Show": "Mostrar", "Hide": "Ocultar",
    "Sign In to Dashboard": "Entrar no painel", "New to Veltrix Capital?": "Novo na Veltrix Capital?",
    "Create an Account": "Criar uma conta", "Create Investor Account": "Criar conta de investidor",
    "Full Name": "Nome completo", "Email Address": "Endereço de e-mail", "Phone Number": "Telefone",
    "Country": "País", "Preferred Tier": "Nível preferido", "Confirm Password": "Confirmar senha",
    "Create Account": "Criar conta", "Already have an account?": "Já tem uma conta?",
    "Sign In": "Entrar", "Deposit": "Depósito", "Withdrawal": "Saque", "Support": "Suporte",
    "Profile": "Perfil", "Alerts": "Alertas", "Dashboard": "Painel",
    "Available Balance": "Saldo disponível", "Total Invested": "Total investido",
    "Accumulated Profit": "Lucro acumulado", "Profit Unlock Status": "Status de liberação do lucro",
    "Active Plans & Withdrawal Schedule": "Planos ativos e cronograma de saques",
    "Make a Deposit": "Fazer um depósito", "Select Payment Network": "Selecionar rede de pagamento",
    "Copy Address": "Copiar endereço", "Copy Amount": "Copiar valor", "Submit Deposit": "Enviar depósito",
    "Plan Tier & Lock Rules": "Nível do plano e regras de bloqueio", "Recent Deposits": "Depósitos recentes",
    "Request a Withdrawal": "Solicitar saque", "Withdrawal Request History": "Histórico de solicitações de saque",
    "Edit Profile & Payout Details": "Editar perfil e dados de pagamento",
    "Save Profile Changes": "Salvar alterações do perfil", "Live Support": "Suporte ao vivo",
    "Refresh": "Atualizar", "Message": "Mensagem", "Send message": "Enviar mensagem",
    "How can we help?": "Como podemos ajudar?", "View Alerts": "Ver alertas",
    "Mark All as Read": "Marcar tudo como lido", "Profit Calculator": "Calculadora de lucro",
    "Investment Amount (USD $)": "Valor do investimento (USD $)", "Select Plan Tier": "Selecionar nível do plano",
    "Selected Plan": "Plano selecionado", "Daily Profit": "Lucro diário",
    "Weekly Profit (7d)": "Lucro semanal (7 dias)", "Monthly Profit (30d)": "Lucro mensal (30 dias)",
    "Investment Plans": "Planos de investimento", "Admin Portal": "Portal do administrador",
  },
};

// Offer the full supported locale set in one consistent order on every page selector.
const languageNames = {
  en: "English",
  es: "Español",
  fr: "Français",
  de: "Deutsch",
  pt: "Português",
  it: "Italiano",
  nl: "Nederlands",
  pl: "Polski",
  uk: "Українська",
  ru: "Русский",
  tr: "Türkçe",
  ar: "العربية",
  hi: "हिन्दी",
  bn: "বাংলা",
  ur: "اردو",
  zh: "中文（简体）",
  ja: "日本語",
  ko: "한국어",
  vi: "Tiếng Việt",
  th: "ไทย",
  id: "Bahasa Indonesia",
  ms: "Bahasa Melayu",
  tl: "Filipino",
  ro: "Română",
  el: "Ελληνικά",
  cs: "Čeština",
  sv: "Svenska",
  hu: "Magyar",
  sw: "Kiswahili",
};

// FlagCDN PNGs are served locally so the picker does not make third-party requests from visitors.
const languageFlagCodes = {
  en: "gb", es: "es", fr: "fr", de: "de", pt: "pt", it: "it", nl: "nl", pl: "pl",
  uk: "ua", ru: "ru", tr: "tr", ar: "sa", hi: "in", bn: "bd", ur: "pk", zh: "cn",
  ja: "jp", ko: "kr", vi: "vn", th: "th", id: "id", ms: "my", tl: "ph", ro: "ro",
  el: "gr", cs: "cz", sv: "se", hu: "hu", sw: "tz",
};

// Keep phrase order explicit so the same core interface and plan terms are covered in each locale.
const localePhraseKeys = {
  common: [
    "Select language", "Plans", "Calculator", "How It Works", "Menu", "Login",
    "Get Started", "Back to Home", "Sign Out", "Deposit", "Withdrawal", "Support",
    "Profile", "Alerts", "Dashboard", "Overview", "Welcome Back", "Welcome,",
    "Password", "Forgot Password?", "Sign In to Dashboard", "Create Account",
    "Create Investor Account", "Full Name", "Email Address", "Email Address or Phone Number",
    "Phone Number", "Country", "Confirm Password", "Already have an account?", "Sign In",
  ],
  dashboard: [
    "Available Balance", "Total Invested", "Accumulated Profit", "Profit Unlock Status",
    "Active Plans & Withdrawal Schedule", "Make a Deposit", "Select Payment Network",
    "Copy Address", "Copy Amount", "Submit Deposit", "Recent Deposits", "Request a Withdrawal",
    "Withdrawal Request History", "Edit Profile & Payout Details", "Save Profile Changes",
    "Live Support", "View Alerts", "Mark All as Read", "Refresh", "Message", "Send message",
    "How can we help?", "No active plan", "No active lock", "No approved plans yet.",
  ],
  plans: [
    "Profit Calculator", "Investment Plans", "Selected Plan", "Daily Profit", "Daily profit",
    "Weekly Profit (7d)", "Monthly Profit (30d)", "Choose Standard", "Choose Pro", "Choose VIP",
    "Deposit:", "Minimum deposit:", "Withdrawal unlocks after:", "Withdrawal unlocks after",
    "30 full days from approval", "30 full days", "30-day lock", "30-Day Lock",
    "Global crypto support", "Priority deposit & payout review", "Admin-reviewed withdrawal requests",
    "/ day", "Plan", "Principal", "Daily return", "Profit earned", "Locked",
    "Withdrawal Unlocked", "Withdrawal unlocks in {days}d {hours}h {minutes}m",
    "Unlock schedule unavailable", "Active Plan: None", "Active Plan: {plan} ({rate}% / day)",
    "Rate: {rate}% daily", "Lock: {days} days from approval",
  ],
};

// Locale rows keep translated navigation, account, dashboard, and plan copy together.
const localeRows = {
  it: {
    common: "Seleziona lingua|Piani|Calcolatore|Come funziona|Menu|Accedi|Inizia|Torna alla home|Esci|Deposito|Prelievo|Assistenza|Profilo|Avvisi|Pannello|Panoramica|Bentornato|Benvenuto,|Password|Password dimenticata?|Accedi alla dashboard|Crea account|Crea un account investitore|Nome completo|Indirizzo e-mail|Indirizzo e-mail o numero di telefono|Numero di telefono|Paese|Conferma password|Hai già un account?|Accedi",
    dashboard: "Saldo disponibile|Totale investito|Profitto accumulato|Stato sblocco profitti|Piani attivi e calendario dei prelievi|Effettua un deposito|Seleziona rete di pagamento|Copia indirizzo|Copia importo|Invia deposito|Depositi recenti|Richiedi un prelievo|Cronologia delle richieste di prelievo|Modifica profilo e dati di pagamento|Salva modifiche al profilo|Assistenza in diretta|Visualizza avvisi|Segna tutto come letto|Aggiorna|Messaggio|Invia messaggio|Come possiamo aiutarti?|Nessun piano attivo|Nessun blocco attivo|Nessun piano approvato.",
    plans: "Calcolatore dei profitti|Piani di investimento|Piano selezionato|Profitto giornaliero|Profitto giornaliero|Profitto settimanale (7 gg)|Profitto mensile (30 gg)|Scegli Standard|Scegli Pro|Scegli VIP|Deposito:|Deposito minimo:|Prelievo disponibile dopo:|Prelievo disponibile dopo|30 giorni completi dall’approvazione|30 giorni completi|Blocco di 30 giorni|Blocco di 30 giorni|Supporto crypto globale|Revisione prioritaria di depositi e pagamenti|Richieste di prelievo esaminate dall’amministratore|/ giorno|Piano|Capitale|Rendimento giornaliero|Profitto maturato|Bloccato|Prelievo disponibile|Prelievo disponibile tra {days}g {hours}h {minutes}m|Programma di sblocco non disponibile|Nessun piano attivo|Piano attivo: {plan} ({rate}% / giorno)|Tasso: {rate}% al giorno|Blocco: {days} giorni dall’approvazione",
  },
  nl: {
    common: "Taal kiezen|Plannen|Rekenmachine|Zo werkt het|Menu|Inloggen|Aan de slag|Terug naar home|Uitloggen|Storten|Opnemen|Ondersteuning|Profiel|Meldingen|Dashboard|Overzicht|Welkom terug|Welkom,|Wachtwoord|Wachtwoord vergeten?|Inloggen op dashboard|Account aanmaken|Beleggersaccount aanmaken|Volledige naam|E-mailadres|E-mailadres of telefoonnummer|Telefoonnummer|Land|Wachtwoord bevestigen|Heb je al een account?|Inloggen",
    dashboard: "Beschikbaar saldo|Totaal geïnvesteerd|Opgebouwde winst|Status winstvrijgave|Actieve plannen en opnameschema|Storting doen|Betaalnetwerk selecteren|Adres kopiëren|Bedrag kopiëren|Storting verzenden|Recente stortingen|Opname aanvragen|Geschiedenis opnameverzoeken|Profiel- en uitbetalingsgegevens bewerken|Profielwijzigingen opslaan|Live ondersteuning|Meldingen bekijken|Alles als gelezen markeren|Vernieuwen|Bericht|Bericht verzenden|Hoe kunnen we helpen?|Geen actief plan|Geen actieve blokkering|Nog geen goedgekeurde plannen.",
    plans: "Winstcalculator|Beleggingsplannen|Geselecteerd plan|Dagelijkse winst|Dagelijkse winst|Wekelijkse winst (7 dagen)|Maandelijkse winst (30 dagen)|Kies Standard|Kies Pro|Kies VIP|Storting:|Minimale storting:|Opname mogelijk na:|Opname mogelijk na|30 volledige dagen na goedkeuring|30 volledige dagen|Blokkering van 30 dagen|Blokkering van 30 dagen|Wereldwijde cryptoondersteuning|Prioriteitscontrole van stortingen en uitbetalingen|Opnameverzoeken beoordeeld door beheerder|/ dag|Plan|Hoofdsom|Dagelijks rendement|Verdiende winst|Geblokkeerd|Opname beschikbaar|Opname over {days}d {hours}u {minutes}m|Ontgrendelschema niet beschikbaar|Geen actief plan|Actief plan: {plan} ({rate}% / dag)|Rente: {rate}% per dag|Blokkering: {days} dagen na goedkeuring",
  },
  tr: {
    common: "Dil seçin|Planlar|Hesaplayıcı|Nasıl Çalışır|Menü|Giriş Yap|Başlayın|Ana Sayfaya Dön|Çıkış Yap|Yatırma|Çekme|Destek|Profil|Uyarılar|Kontrol Paneli|Genel Bakış|Tekrar hoş geldiniz|Hoş geldiniz,|Şifre|Şifrenizi mi unuttunuz?|Panele Giriş Yap|Hesap Oluştur|Yatırımcı Hesabı Oluştur|Ad Soyad|E-posta Adresi|E-posta Adresi veya Telefon Numarası|Telefon Numarası|Ülke|Şifreyi Onayla|Zaten hesabınız var mı?|Giriş Yap",
    dashboard: "Kullanılabilir Bakiye|Toplam Yatırım|Birikmiş Kâr|Kâr Açılma Durumu|Aktif Planlar ve Çekim Takvimi|Para Yatır|Ödeme Ağı Seç|Adresi Kopyala|Tutarı Kopyala|Yatırımı Gönder|Son Yatırımlar|Para Çekme Talebi|Çekim Talep Geçmişi|Profili ve Ödeme Bilgilerini Düzenle|Profil Değişikliklerini Kaydet|Canlı Destek|Uyarıları Görüntüle|Tümünü Okundu Olarak İşaretle|Yenile|Mesaj|Mesaj Gönder|Nasıl yardımcı olabiliriz?|Aktif plan yok|Aktif kilit yok|Henüz onaylanmış plan yok.",
    plans: "Kâr Hesaplayıcı|Yatırım Planları|Seçili Plan|Günlük Kâr|Günlük Kâr|Haftalık Kâr (7 gün)|Aylık Kâr (30 gün)|Standard'ı Seç|Pro'yu Seç|VIP'ı Seç|Yatırım:|Minimum yatırım:|Çekim için bekleme:|Çekim için bekleme|Onaydan sonra 30 tam gün|30 tam gün|30 Günlük Kilit|30 Günlük Kilit|Küresel kripto desteği|Öncelikli yatırım ve ödeme incelemesi|Yönetici tarafından incelenen çekim talepleri|/ gün|Plan|Ana para|Günlük getiri|Elde edilen kâr|Kilitli|Çekim Açıldı|Çekime {days}g {hours}s {minutes}d kaldı|Açılma takvimi kullanılamıyor|Aktif plan yok|Aktif Plan: {plan} (günlük %{rate})|Oran: günlük %{rate}|Kilit: onaydan itibaren {days} gün",
  },
  ar: {
    common: "اختر اللغة|الخطط|الحاسبة|كيف يعمل|القائمة|تسجيل الدخول|ابدأ الآن|العودة إلى الرئيسية|تسجيل الخروج|إيداع|سحب|الدعم|الملف الشخصي|التنبيهات|لوحة التحكم|نظرة عامة|مرحبًا بعودتك|مرحبًا،|كلمة المرور|هل نسيت كلمة المرور؟|الدخول إلى لوحة التحكم|إنشاء حساب|إنشاء حساب مستثمر|الاسم الكامل|البريد الإلكتروني|البريد الإلكتروني أو رقم الهاتف|رقم الهاتف|البلد|تأكيد كلمة المرور|هل لديك حساب بالفعل؟|تسجيل الدخول",
    dashboard: "الرصيد المتاح|إجمالي الاستثمار|الأرباح المتراكمة|حالة إتاحة الأرباح|الخطط النشطة وجدول السحب|إجراء إيداع|اختر شبكة الدفع|نسخ العنوان|نسخ المبلغ|إرسال الإيداع|الإيداعات الأخيرة|طلب سحب|سجل طلبات السحب|تعديل الملف الشخصي وبيانات الدفع|حفظ تغييرات الملف الشخصي|الدعم المباشر|عرض التنبيهات|تحديد الكل كمقروء|تحديث|رسالة|إرسال رسالة|كيف يمكننا مساعدتك؟|لا توجد خطة نشطة|لا يوجد قفل نشط|لا توجد خطط معتمدة بعد.",
    plans: "حاسبة الأرباح|خطط الاستثمار|الخطة المحددة|الربح اليومي|الربح اليومي|الربح الأسبوعي (7 أيام)|الربح الشهري (30 يومًا)|اختر Standard|اختر Pro|اختر VIP|الإيداع:|الحد الأدنى للإيداع:|السحب متاح بعد:|السحب متاح بعد|30 يومًا كاملًا من الموافقة|30 يومًا كاملًا|قفل لمدة 30 يومًا|قفل لمدة 30 يومًا|دعم العملات الرقمية عالميًا|مراجعة ذات أولوية للإيداعات والمدفوعات|طلبات السحب التي يراجعها المسؤول|/ يوم|الخطة|رأس المال|العائد اليومي|الربح المكتسب|مقفل|السحب متاح|السحب متاح خلال {days} يوم و{hours} ساعة و{minutes} دقيقة|جدول الإتاحة غير متاح|لا توجد خطة نشطة|الخطة النشطة: {plan} ({rate}% / يوم)|المعدل: {rate}% يوميًا|القفل: {days} يومًا من الموافقة",
  },
  hi: {
    common: "भाषा चुनें|योजनाएँ|कैलकुलेटर|यह कैसे काम करता है|मेनू|लॉगिन|शुरू करें|होम पर वापस जाएँ|लॉग आउट|जमा करें|निकासी|सहायता|प्रोफ़ाइल|सूचनाएँ|डैशबोर्ड|अवलोकन|वापसी पर स्वागत है|स्वागत है,|पासवर्ड|पासवर्ड भूल गए?|डैशबोर्ड में साइन इन करें|खाता बनाएँ|निवेशक खाता बनाएँ|पूरा नाम|ईमेल पता|ईमेल पता या फ़ोन नंबर|फ़ोन नंबर|देश|पासवर्ड की पुष्टि करें|क्या आपका पहले से खाता है?|साइन इन",
    dashboard: "उपलब्ध शेष राशि|कुल निवेश|संचित लाभ|लाभ अनलॉक स्थिति|सक्रिय योजनाएँ और निकासी समय-सारणी|जमा करें|भुगतान नेटवर्क चुनें|पता कॉपी करें|राशि कॉपी करें|जमा भेजें|हाल के जमा|निकासी का अनुरोध करें|निकासी अनुरोध इतिहास|प्रोफ़ाइल और भुगतान विवरण संपादित करें|प्रोफ़ाइल परिवर्तन सहेजें|लाइव सहायता|सूचनाएँ देखें|सभी को पढ़ा हुआ चिह्नित करें|रीफ़्रेश करें|संदेश|संदेश भेजें|हम कैसे सहायता कर सकते हैं?|कोई सक्रिय योजना नहीं|कोई सक्रिय लॉक नहीं|अभी तक कोई स्वीकृत योजना नहीं।",
    plans: "लाभ कैलकुलेटर|निवेश योजनाएँ|चयनित योजना|दैनिक लाभ|दैनिक लाभ|साप्ताहिक लाभ (7 दिन)|मासिक लाभ (30 दिन)|Standard चुनें|Pro चुनें|VIP चुनें|जमा:|न्यूनतम जमा:|निकासी उपलब्ध होगी:|निकासी उपलब्ध होगी|अनुमोदन के बाद पूरे 30 दिन|पूरे 30 दिन|30-दिन लॉक|30-दिन लॉक|वैश्विक क्रिप्टो सहायता|जमा और भुगतान की प्राथमिकता समीक्षा|व्यवस्थापक द्वारा समीक्षा किए गए निकासी अनुरोध|/ दिन|योजना|मूलधन|दैनिक रिटर्न|अर्जित लाभ|लॉक है|निकासी अनलॉक|निकासी {days} दिन {hours} घंटे {minutes} मिनट में उपलब्ध होगी|अनलॉक समय-सारणी उपलब्ध नहीं|कोई सक्रिय योजना नहीं|सक्रिय योजना: {plan} ({rate}% / दिन)|दर: {rate}% दैनिक|लॉक: अनुमोदन से {days} दिन",
  },
  bn: {
    common: "ভাষা নির্বাচন করুন|পরিকল্পনা|ক্যালকুলেটর|যেভাবে কাজ করে|মেনু|লগইন|শুরু করুন|হোমে ফিরুন|লগআউট|জমা|উত্তোলন|সহায়তা|প্রোফাইল|সতর্কতা|ড্যাশবোর্ড|সারসংক্ষেপ|ফিরে আসায় স্বাগতম|স্বাগতম,|পাসওয়ার্ড|পাসওয়ার্ড ভুলে গেছেন?|ড্যাশবোর্ডে সাইন ইন|অ্যাকাউন্ট তৈরি করুন|বিনিয়োগকারী অ্যাকাউন্ট তৈরি করুন|পূর্ণ নাম|ইমেইল ঠিকানা|ইমেইল ঠিকানা বা ফোন নম্বর|ফোন নম্বর|দেশ|পাসওয়ার্ড নিশ্চিত করুন|আপনার কি আগে থেকেই অ্যাকাউন্ট আছে?|সাইন ইন",
    dashboard: "উপলভ্য ব্যালেন্স|মোট বিনিয়োগ|সঞ্চিত মুনাফা|মুনাফা আনলকের অবস্থা|সক্রিয় পরিকল্পনা ও উত্তোলনের সময়সূচি|জমা করুন|পেমেন্ট নেটওয়ার্ক নির্বাচন করুন|ঠিকানা কপি করুন|পরিমাণ কপি করুন|জমা পাঠান|সাম্প্রতিক জমা|উত্তোলনের অনুরোধ|উত্তোলনের অনুরোধের ইতিহাস|প্রোফাইল ও পেআউটের তথ্য সম্পাদনা|প্রোফাইলের পরিবর্তন সংরক্ষণ|লাইভ সহায়তা|সতর্কতা দেখুন|সব পড়া হিসেবে চিহ্নিত করুন|রিফ্রেশ|বার্তা|বার্তা পাঠান|আমরা কীভাবে সাহায্য করতে পারি?|কোনো সক্রিয় পরিকল্পনা নেই|কোনো সক্রিয় লক নেই|এখনও কোনো অনুমোদিত পরিকল্পনা নেই।",
    plans: "মুনাফা ক্যালকুলেটর|বিনিয়োগ পরিকল্পনা|নির্বাচিত পরিকল্পনা|দৈনিক মুনাফা|দৈনিক মুনাফা|সাপ্তাহিক মুনাফা (৭ দিন)|মাসিক মুনাফা (৩০ দিন)|Standard বেছে নিন|Pro বেছে নিন|VIP বেছে নিন|জমা:|সর্বনিম্ন জমা:|উত্তোলন করা যাবে:|উত্তোলন করা যাবে|অনুমোদনের পর পূর্ণ ৩০ দিন|পূর্ণ ৩০ দিন|৩০ দিনের লক|৩০ দিনের লক|বিশ্বব্যাপী ক্রিপ্টো সহায়তা|জমা ও পেআউটের অগ্রাধিকার পর্যালোচনা|প্রশাসকের পর্যালোচনা করা উত্তোলনের অনুরোধ|/ দিন|পরিকল্পনা|মূলধন|দৈনিক রিটার্ন|অর্জিত মুনাফা|লক করা|উত্তোলন আনলক হয়েছে|{days} দিন {hours} ঘণ্টা {minutes} মিনিট পরে উত্তোলন করা যাবে|আনলকের সময়সূচি পাওয়া যায়নি|কোনো সক্রিয় পরিকল্পনা নেই|সক্রিয় পরিকল্পনা: {plan} ({rate}% / দিন)|হার: দৈনিক {rate}%|লক: অনুমোদনের পর {days} দিন",
  },
  ur: {
    common: "زبان منتخب کریں|منصوبے|کیلکولیٹر|یہ کیسے کام کرتا ہے|مینو|لاگ اِن|شروع کریں|ہوم پر واپس جائیں|لاگ آؤٹ|جمع|رقم نکلوانا|مدد|پروفائل|اطلاعات|ڈیش بورڈ|جائزہ|واپسی پر خوش آمدید|خوش آمدید،|پاس ورڈ|پاس ورڈ بھول گئے؟|ڈیش بورڈ میں سائن اِن|اکاؤنٹ بنائیں|سرمایہ کار اکاؤنٹ بنائیں|پورا نام|ای میل پتہ|ای میل پتہ یا فون نمبر|فون نمبر|ملک|پاس ورڈ کی تصدیق کریں|کیا آپ کا پہلے سے اکاؤنٹ ہے؟|سائن اِن",
    dashboard: "دستیاب بیلنس|کل سرمایہ کاری|جمع شدہ منافع|منافع کھولنے کی حالت|فعال منصوبے اور رقم نکلوانے کا شیڈول|رقم جمع کریں|ادائیگی کا نیٹ ورک منتخب کریں|پتہ نقل کریں|رقم نقل کریں|جمع کرائیں|حالیہ جمع|رقم نکلوانے کی درخواست|رقم نکلوانے کی درخواستوں کی تاریخ|پروفائل اور ادائیگی کی تفصیلات میں ترمیم|پروفائل کی تبدیلیاں محفوظ کریں|براہِ راست مدد|اطلاعات دیکھیں|سب کو پڑھا ہوا نشان زد کریں|تازہ کریں|پیغام|پیغام بھیجیں|ہم کیسے مدد کر سکتے ہیں؟|کوئی فعال منصوبہ نہیں|کوئی فعال لاک نہیں|ابھی کوئی منظور شدہ منصوبہ نہیں۔",
    plans: "منافع کیلکولیٹر|سرمایہ کاری کے منصوبے|منتخب منصوبہ|روزانہ منافع|روزانہ منافع|ہفتہ وار منافع (7 دن)|ماہانہ منافع (30 دن)|Standard منتخب کریں|Pro منتخب کریں|VIP منتخب کریں|جمع:|کم از کم جمع:|رقم نکلوانا دستیاب ہوگا:|رقم نکلوانا دستیاب ہوگا|منظوری کے بعد پورے 30 دن|پورے 30 دن|30 دن کا لاک|30 دن کا لاک|عالمی کرپٹو مدد|جمع اور ادائیگیوں کا ترجیحی جائزہ|منتظم کے زیرِ جائزہ رقم نکلوانے کی درخواستیں|/ دن|منصوبہ|اصل سرمایہ|روزانہ منافع کی شرح|حاصل شدہ منافع|مقفل|رقم نکلوانا کھل گیا|{days} دن {hours} گھنٹے {minutes} منٹ میں رقم نکلوانا دستیاب ہوگا|کھولنے کا شیڈول دستیاب نہیں|کوئی فعال منصوبہ نہیں|فعال منصوبہ: {plan} ({rate}% / دن)|شرح: روزانہ {rate}%|لاک: منظوری سے {days} دن",
  },
  zh: {
    common: "选择语言|计划|计算器|运作方式|菜单|登录|开始使用|返回首页|退出登录|存入|提现|支持|个人资料|提醒|控制面板|概览|欢迎回来|欢迎，|密码|忘记密码？|登录控制面板|创建账户|创建投资者账户|全名|电子邮箱|电子邮箱或电话号码|电话号码|国家/地区|确认密码|已有账户？|登录",
    dashboard: "可用余额|累计投资|累计收益|收益解锁状态|有效计划与提现时间表|存入资金|选择支付网络|复制地址|复制金额|提交存款|近期存款|申请提现|提现申请记录|编辑个人资料和付款信息|保存个人资料更改|在线支持|查看提醒|全部标记为已读|刷新|消息|发送消息|我们能为您提供什么帮助？|没有有效计划|没有有效锁定|暂无已批准的计划。",
    plans: "收益计算器|投资计划|已选计划|每日收益|每日收益|每周收益（7天）|每月收益（30天）|选择 Standard|选择 Pro|选择 VIP|存款：|最低存款：|提现解锁时间：|提现解锁时间|管理员批准后满30天|满30天|锁定30天|30天锁定|全球加密货币支持|优先审核存款和付款|管理员审核的提现申请|/ 天|计划|本金|每日回报|已获收益|已锁定|提现已解锁|{days}天{hours}小时{minutes}分钟后可提现|解锁时间表不可用|没有有效计划|有效计划：{plan}（{rate}% / 天）|利率：每日{rate}%|锁定：管理员批准后{days}天",
  },
  ja: {
    common: "言語を選択|プラン|計算ツール|仕組み|メニュー|ログイン|始める|ホームに戻る|ログアウト|入金|出金|サポート|プロフィール|通知|ダッシュボード|概要|おかえりなさい|ようこそ、|パスワード|パスワードをお忘れですか？|ダッシュボードにログイン|アカウントを作成|投資家アカウントを作成|氏名|メールアドレス|メールアドレスまたは電話番号|電話番号|国|パスワードを確認|すでにアカウントをお持ちですか？|ログイン",
    dashboard: "利用可能残高|投資総額|累計利益|利益のロック解除状況|有効なプランと出金スケジュール|入金する|決済ネットワークを選択|アドレスをコピー|金額をコピー|入金を送信|最近の入金|出金を申請|出金申請履歴|プロフィールと支払い情報を編集|プロフィールの変更を保存|ライブサポート|通知を見る|すべて既読にする|更新|メッセージ|メッセージを送信|どのようにお手伝いできますか？|有効なプランはありません|有効なロックはありません|承認済みのプランはありません。",
    plans: "利益計算ツール|投資プラン|選択中のプラン|日次利益|日次利益|週間利益（7日）|月間利益（30日）|Standardを選択|Proを選択|VIPを選択|入金：|最低入金額：|出金可能まで：|出金可能まで|承認後30日間|30日間|30日間ロック|30日ロック|世界中の暗号資産に対応|入金と支払いを優先審査|管理者が審査する出金申請|/ 日|プラン|元本|日次リターン|獲得利益|ロック中|出金可能|出金まで{days}日{hours}時間{minutes}分|ロック解除予定はありません|有効なプランはありません|有効なプラン：{plan}（{rate}% / 日）|利率：日次{rate}%|ロック：承認から{days}日",
  },
  ko: {
    common: "언어 선택|플랜|계산기|이용 방법|메뉴|로그인|시작하기|홈으로 돌아가기|로그아웃|입금|출금|지원|프로필|알림|대시보드|개요|다시 오신 것을 환영합니다|환영합니다,|비밀번호|비밀번호를 잊으셨나요?|대시보드 로그인|계정 만들기|투자자 계정 만들기|성명|이메일 주소|이메일 주소 또는 전화번호|전화번호|국가|비밀번호 확인|이미 계정이 있으신가요?|로그인",
    dashboard: "사용 가능 잔액|총 투자액|누적 수익|수익 잠금 해제 상태|활성 플랜 및 출금 일정|입금하기|결제 네트워크 선택|주소 복사|금액 복사|입금 제출|최근 입금|출금 요청|출금 요청 내역|프로필 및 지급 정보 수정|프로필 변경 사항 저장|실시간 지원|알림 보기|모두 읽음으로 표시|새로 고침|메시지|메시지 보내기|무엇을 도와드릴까요?|활성 플랜 없음|활성 잠금 없음|승인된 플랜이 없습니다.",
    plans: "수익 계산기|투자 플랜|선택한 플랜|일일 수익|일일 수익|주간 수익 (7일)|월간 수익 (30일)|Standard 선택|Pro 선택|VIP 선택|입금:|최소 입금액:|출금 가능 시점:|출금 가능 시점|관리자 승인 후 30일|30일|30일 잠금|30일 잠금|전 세계 암호화폐 지원|입금 및 지급 우선 검토|관리자 검토 출금 요청|/ 일|플랜|원금|일일 수익률|누적 수익|잠김|출금 가능|{days}일 {hours}시간 {minutes}분 후 출금 가능|잠금 해제 일정 없음|활성 플랜 없음|활성 플랜: {plan} ({rate}% / 일)|수익률: 일일 {rate}%|잠금: 승인 후 {days}일",
  },
  vi: {
    common: "Chọn ngôn ngữ|Kế hoạch|Máy tính|Cách hoạt động|Menu|Đăng nhập|Bắt đầu|Về trang chủ|Đăng xuất|Nạp tiền|Rút tiền|Hỗ trợ|Hồ sơ|Cảnh báo|Bảng điều khiển|Tổng quan|Chào mừng bạn quay lại|Xin chào,|Mật khẩu|Quên mật khẩu?|Đăng nhập vào bảng điều khiển|Tạo tài khoản|Tạo tài khoản nhà đầu tư|Họ và tên|Địa chỉ email|Email hoặc số điện thoại|Số điện thoại|Quốc gia|Xác nhận mật khẩu|Bạn đã có tài khoản?|Đăng nhập",
    dashboard: "Số dư khả dụng|Tổng vốn đầu tư|Lợi nhuận tích lũy|Trạng thái mở khóa lợi nhuận|Kế hoạch đang hoạt động và lịch rút tiền|Nạp tiền|Chọn mạng thanh toán|Sao chép địa chỉ|Sao chép số tiền|Gửi khoản nạp|Khoản nạp gần đây|Yêu cầu rút tiền|Lịch sử yêu cầu rút tiền|Chỉnh sửa hồ sơ và thông tin thanh toán|Lưu thay đổi hồ sơ|Hỗ trợ trực tiếp|Xem cảnh báo|Đánh dấu tất cả đã đọc|Làm mới|Tin nhắn|Gửi tin nhắn|Chúng tôi có thể giúp gì cho bạn?|Không có kế hoạch đang hoạt động|Không có khóa đang hoạt động|Chưa có kế hoạch nào được duyệt.",
    plans: "Máy tính lợi nhuận|Kế hoạch đầu tư|Kế hoạch đã chọn|Lợi nhuận hàng ngày|Lợi nhuận hàng ngày|Lợi nhuận hàng tuần (7 ngày)|Lợi nhuận hàng tháng (30 ngày)|Chọn Standard|Chọn Pro|Chọn VIP|Nạp tiền:|Số tiền nạp tối thiểu:|Có thể rút sau:|Có thể rút sau|30 ngày đầy đủ kể từ khi duyệt|30 ngày đầy đủ|Khóa 30 ngày|Khóa 30 ngày|Hỗ trợ tiền mã hóa toàn cầu|Ưu tiên xem xét khoản nạp và thanh toán|Yêu cầu rút tiền do quản trị viên xem xét|/ ngày|Kế hoạch|Vốn gốc|Lợi nhuận hàng ngày|Lợi nhuận đã kiếm|Đang khóa|Đã mở khóa rút tiền|Có thể rút sau {days} ngày {hours} giờ {minutes} phút|Không có lịch mở khóa|Không có kế hoạch đang hoạt động|Kế hoạch đang hoạt động: {plan} ({rate}% / ngày)|Tỷ lệ: {rate}% mỗi ngày|Khóa: {days} ngày kể từ khi duyệt",
  },
  th: {
    common: "เลือกภาษา|แผน|เครื่องคำนวณ|วิธีการทำงาน|เมนู|เข้าสู่ระบบ|เริ่มต้น|กลับหน้าหลัก|ออกจากระบบ|ฝากเงิน|ถอนเงิน|ฝ่ายสนับสนุน|โปรไฟล์|การแจ้งเตือน|แดชบอร์ด|ภาพรวม|ยินดีต้อนรับกลับ|ยินดีต้อนรับ,|รหัสผ่าน|ลืมรหัสผ่าน?|เข้าสู่แดชบอร์ด|สร้างบัญชี|สร้างบัญชีนักลงทุน|ชื่อเต็ม|อีเมล|อีเมลหรือหมายเลขโทรศัพท์|หมายเลขโทรศัพท์|ประเทศ|ยืนยันรหัสผ่าน|มีบัญชีอยู่แล้วใช่ไหม?|เข้าสู่ระบบ",
    dashboard: "ยอดเงินคงเหลือที่ใช้ได้|ยอดลงทุนทั้งหมด|กำไรสะสม|สถานะปลดล็อกกำไร|แผนที่ใช้งานและกำหนดการถอน|ฝากเงิน|เลือกเครือข่ายชำระเงิน|คัดลอกที่อยู่|คัดลอกจำนวนเงิน|ส่งรายการฝาก|รายการฝากล่าสุด|ขอถอนเงิน|ประวัติคำขอถอนเงิน|แก้ไขโปรไฟล์และข้อมูลการจ่ายเงิน|บันทึกการเปลี่ยนแปลงโปรไฟล์|ฝ่ายสนับสนุนสด|ดูการแจ้งเตือน|ทำเครื่องหมายว่าอ่านแล้วทั้งหมด|รีเฟรช|ข้อความ|ส่งข้อความ|เราช่วยอะไรคุณได้บ้าง?|ไม่มีแผนที่ใช้งาน|ไม่มีการล็อกที่ใช้งาน|ยังไม่มีแผนที่อนุมัติ",
    plans: "เครื่องคำนวณกำไร|แผนการลงทุน|แผนที่เลือก|กำไรรายวัน|กำไรรายวัน|กำไรรายสัปดาห์ (7 วัน)|กำไรรายเดือน (30 วัน)|เลือก Standard|เลือก Pro|เลือก VIP|ฝากเงิน:|ยอดฝากขั้นต่ำ:|ถอนได้หลังจาก:|ถอนได้หลังจาก|ครบ 30 วันหลังอนุมัติ|ครบ 30 วัน|ล็อก 30 วัน|ล็อก 30 วัน|รองรับคริปโตทั่วโลก|ตรวจสอบเงินฝากและการจ่ายเงินเป็นลำดับแรก|คำขอถอนเงินที่ผู้ดูแลตรวจสอบ|/ วัน|แผน|เงินต้น|ผลตอบแทนรายวัน|กำไรที่ได้รับ|ล็อกอยู่|ถอนเงินได้แล้ว|ถอนได้ใน {days} วัน {hours} ชั่วโมง {minutes} นาที|ไม่มีตารางปลดล็อก|ไม่มีแผนที่ใช้งาน|แผนที่ใช้งาน: {plan} ({rate}% / วัน)|อัตรา: {rate}% ต่อวัน|ล็อก: {days} วันหลังอนุมัติ",
  },
  id: {
    common: "Pilih bahasa|Rencana|Kalkulator|Cara Kerja|Menu|Masuk|Mulai|Kembali ke Beranda|Keluar|Deposit|Penarikan|Dukungan|Profil|Peringatan|Dasbor|Ringkasan|Selamat datang kembali|Selamat datang,|Kata Sandi|Lupa Kata Sandi?|Masuk ke Dasbor|Buat Akun|Buat Akun Investor|Nama Lengkap|Alamat Email|Alamat Email atau Nomor Telepon|Nomor Telepon|Negara|Konfirmasi Kata Sandi|Sudah punya akun?|Masuk",
    dashboard: "Saldo Tersedia|Total Investasi|Akumulasi Keuntungan|Status Pembukaan Keuntungan|Rencana Aktif dan Jadwal Penarikan|Lakukan Deposit|Pilih Jaringan Pembayaran|Salin Alamat|Salin Jumlah|Kirim Deposit|Deposit Terbaru|Ajukan Penarikan|Riwayat Permintaan Penarikan|Edit Profil dan Detail Pembayaran|Simpan Perubahan Profil|Dukungan Langsung|Lihat Peringatan|Tandai Semua Sudah Dibaca|Segarkan|Pesan|Kirim Pesan|Ada yang bisa kami bantu?|Tidak ada rencana aktif|Tidak ada penguncian aktif|Belum ada rencana yang disetujui.",
    plans: "Kalkulator Keuntungan|Rencana Investasi|Rencana Terpilih|Keuntungan Harian|Keuntungan Harian|Keuntungan Mingguan (7 hari)|Keuntungan Bulanan (30 hari)|Pilih Standard|Pilih Pro|Pilih VIP|Deposit:|Deposit minimum:|Penarikan tersedia setelah:|Penarikan tersedia setelah|30 hari penuh sejak persetujuan|30 hari penuh|Kunci 30 hari|Kunci 30 Hari|Dukungan kripto global|Prioritas peninjauan deposit dan pembayaran|Permintaan penarikan ditinjau admin|/ hari|Rencana|Pokok|Imbal hasil harian|Keuntungan diperoleh|Terkunci|Penarikan Terbuka|Penarikan tersedia dalam {days}h {hours}j {minutes}m|Jadwal pembukaan tidak tersedia|Tidak ada rencana aktif|Rencana Aktif: {plan} ({rate}% / hari)|Tarif: {rate}% harian|Kunci: {days} hari sejak persetujuan",
  },
  ms: {
    common: "Pilih bahasa|Pelan|Kalkulator|Cara Berfungsi|Menu|Log Masuk|Mula|Kembali ke Laman Utama|Log Keluar|Deposit|Pengeluaran|Sokongan|Profil|Makluman|Papan Pemuka|Gambaran Keseluruhan|Selamat kembali|Selamat datang,|Kata Laluan|Lupa Kata Laluan?|Log Masuk ke Papan Pemuka|Cipta Akaun|Cipta Akaun Pelabur|Nama Penuh|Alamat E-mel|Alamat E-mel atau Nombor Telefon|Nombor Telefon|Negara|Sahkan Kata Laluan|Sudah mempunyai akaun?|Log Masuk",
    dashboard: "Baki Tersedia|Jumlah Dilaburkan|Keuntungan Terkumpul|Status Buka Kunci Keuntungan|Pelan Aktif dan Jadual Pengeluaran|Buat Deposit|Pilih Rangkaian Pembayaran|Salin Alamat|Salin Jumlah|Hantar Deposit|Deposit Terkini|Mohon Pengeluaran|Sejarah Permohonan Pengeluaran|Edit Profil dan Butiran Bayaran|Simpan Perubahan Profil|Sokongan Langsung|Lihat Makluman|Tandakan Semua Telah Dibaca|Muat Semula|Mesej|Hantar Mesej|Bagaimana kami boleh membantu?|Tiada pelan aktif|Tiada kunci aktif|Belum ada pelan yang diluluskan.",
    plans: "Kalkulator Keuntungan|Pelan Pelaburan|Pelan Dipilih|Keuntungan Harian|Keuntungan Harian|Keuntungan Mingguan (7 hari)|Keuntungan Bulanan (30 hari)|Pilih Standard|Pilih Pro|Pilih VIP|Deposit:|Deposit minimum:|Pengeluaran tersedia selepas:|Pengeluaran tersedia selepas|30 hari penuh selepas kelulusan|30 hari penuh|Kunci 30 hari|Kunci 30 Hari|Sokongan kripto global|Semakan keutamaan untuk deposit dan bayaran|Permohonan pengeluaran disemak pentadbir|/ hari|Pelan|Modal|Pulangan harian|Keuntungan diperoleh|Dikunci|Pengeluaran Dibuka|Pengeluaran tersedia dalam {days}h {hours}j {minutes}m|Jadual buka kunci tidak tersedia|Tiada pelan aktif|Pelan Aktif: {plan} ({rate}% / hari)|Kadar: {rate}% sehari|Kunci: {days} hari selepas kelulusan",
  },
  tl: {
    common: "Pumili ng wika|Mga plano|Calculator|Paano ito gumagana|Menu|Mag-log in|Magsimula|Bumalik sa Home|Mag-log out|Deposito|Pag-withdraw|Suporta|Profile|Mga alerto|Dashboard|Pangkalahatang-ideya|Maligayang pagbabalik|Maligayang pagdating,|Password|Nakalimutan ang password?|Mag-sign in sa Dashboard|Gumawa ng account|Gumawa ng account ng mamumuhunan|Buong pangalan|Email address|Email address o numero ng telepono|Numero ng telepono|Bansa|Kumpirmahin ang password|May account ka na ba?|Mag-sign in",
    dashboard: "Magagamit na balanse|Kabuuang namuhunan|Naipong kita|Katayuan ng pag-unlock ng kita|Mga aktibong plano at iskedyul ng pag-withdraw|Magdeposito|Pumili ng network ng pagbabayad|Kopyahin ang address|Kopyahin ang halaga|Isumite ang deposito|Mga kamakailang deposito|Humiling ng pag-withdraw|Kasaysayan ng kahilingan sa pag-withdraw|I-edit ang profile at detalye ng payout|I-save ang mga pagbabago sa profile|Live na suporta|Tingnan ang mga alerto|Markahan lahat bilang nabasa|I-refresh|Mensahe|Magpadala ng mensahe|Paano kami makakatulong?|Walang aktibong plano|Walang aktibong lock|Wala pang aprubadong plano.",
    plans: "Calculator ng kita|Mga plano sa pamumuhunan|Napiling plano|Arawang kita|Arawang kita|Lingguhang kita (7 araw)|Buwanang kita (30 araw)|Piliin ang Standard|Piliin ang Pro|Piliin ang VIP|Deposito:|Minimum na deposito:|Maaaring mag-withdraw pagkalipas ng:|Maaaring mag-withdraw pagkalipas ng|30 buong araw mula sa pag-apruba|30 buong araw|30-araw na lock|30-Araw na Lock|Pandaigdigang suporta sa crypto|Prayoridad na pagsusuri ng deposito at payout|Mga kahilingan sa pag-withdraw na sinusuri ng admin|/ araw|Plano|Puhunan|Arawang balik|Kita na|Naka-lock|Maaari nang mag-withdraw|Maaari nang mag-withdraw sa loob ng {days} araw {hours} oras {minutes} minuto|Hindi available ang iskedyul ng pag-unlock|Walang aktibong plano|Aktibong Plano: {plan} ({rate}% / araw)|Rate: {rate}% araw-araw|Lock: {days} araw mula sa pag-apruba",
  },
  ro: {
    common: "Selectează limba|Planuri|Calculator|Cum funcționează|Meniu|Autentificare|Începe|Înapoi la pagina principală|Deconectare|Depunere|Retragere|Asistență|Profil|Alerte|Tablou de bord|Prezentare generală|Bine ai revenit|Bun venit,|Parolă|Ai uitat parola?|Autentificare în tablou|Creează cont|Creează cont de investitor|Nume complet|Adresă de e-mail|Adresă de e-mail sau număr de telefon|Număr de telefon|Țară|Confirmă parola|Ai deja un cont?|Autentificare",
    dashboard: "Sold disponibil|Total investit|Profit acumulat|Starea deblocării profitului|Planuri active și programul retragerilor|Efectuează o depunere|Selectează rețeaua de plată|Copiază adresa|Copiază suma|Trimite depunerea|Depuneri recente|Solicită o retragere|Istoricul cererilor de retragere|Editează profilul și detaliile de plată|Salvează modificările profilului|Asistență live|Vezi alertele|Marchează tot ca citit|Reîmprospătează|Mesaj|Trimite mesaj|Cum te putem ajuta?|Niciun plan activ|Nicio blocare activă|Nu există încă planuri aprobate.",
    plans: "Calculator de profit|Planuri de investiții|Plan selectat|Profit zilnic|Profit zilnic|Profit săptămânal (7 zile)|Profit lunar (30 de zile)|Alege Standard|Alege Pro|Alege VIP|Depunere:|Depunere minimă:|Retragerea este disponibilă după:|Retragerea este disponibilă după|30 de zile întregi de la aprobare|30 de zile întregi|Blocare de 30 de zile|Blocare de 30 de zile|Asistență cripto globală|Verificare prioritară a depunerilor și plăților|Cereri de retragere verificate de administrator|/ zi|Plan|Principal|Randament zilnic|Profit obținut|Blocat|Retragere deblocată|Retragerea devine disponibilă în {days}z {hours}h {minutes}m|Programul de deblocare nu este disponibil|Niciun plan activ|Plan activ: {plan} ({rate}% / zi)|Rată: {rate}% zilnic|Blocare: {days} zile de la aprobare",
  },
  el: {
    common: "Επιλογή γλώσσας|Πλάνα|Υπολογιστής|Πώς λειτουργεί|Μενού|Σύνδεση|Ξεκινήστε|Επιστροφή στην αρχική|Αποσύνδεση|Κατάθεση|Ανάληψη|Υποστήριξη|Προφίλ|Ειδοποιήσεις|Πίνακας ελέγχου|Επισκόπηση|Καλώς ήρθατε ξανά|Καλώς ήρθατε,|Κωδικός πρόσβασης|Ξεχάσατε τον κωδικό;|Σύνδεση στον πίνακα|Δημιουργία λογαριασμού|Δημιουργία λογαριασμού επενδυτή|Ονοματεπώνυμο|Διεύθυνση email|Διεύθυνση email ή τηλέφωνο|Αριθμός τηλεφώνου|Χώρα|Επιβεβαίωση κωδικού|Έχετε ήδη λογαριασμό;|Σύνδεση",
    dashboard: "Διαθέσιμο υπόλοιπο|Συνολική επένδυση|Συσσωρευμένο κέρδος|Κατάσταση ξεκλειδώματος κέρδους|Ενεργά πλάνα και πρόγραμμα αναλήψεων|Πραγματοποίηση κατάθεσης|Επιλογή δικτύου πληρωμής|Αντιγραφή διεύθυνσης|Αντιγραφή ποσού|Υποβολή κατάθεσης|Πρόσφατες καταθέσεις|Αίτημα ανάληψης|Ιστορικό αιτημάτων ανάληψης|Επεξεργασία προφίλ και στοιχείων πληρωμής|Αποθήκευση αλλαγών προφίλ|Ζωντανή υποστήριξη|Προβολή ειδοποιήσεων|Σήμανση όλων ως αναγνωσμένων|Ανανέωση|Μήνυμα|Αποστολή μηνύματος|Πώς μπορούμε να βοηθήσουμε;|Δεν υπάρχει ενεργό πλάνο|Δεν υπάρχει ενεργό κλείδωμα|Δεν υπάρχουν εγκεκριμένα πλάνα ακόμη.",
    plans: "Υπολογιστής κέρδους|Επενδυτικά πλάνα|Επιλεγμένο πλάνο|Ημερήσιο κέρδος|Ημερήσιο κέρδος|Εβδομαδιαίο κέρδος (7 ημέρες)|Μηνιαίο κέρδος (30 ημέρες)|Επιλογή Standard|Επιλογή Pro|Επιλογή VIP|Κατάθεση:|Ελάχιστη κατάθεση:|Η ανάληψη ξεκλειδώνει μετά:|Η ανάληψη ξεκλειδώνει μετά|30 πλήρεις ημέρες από την έγκριση|30 πλήρεις ημέρες|Κλείδωμα 30 ημερών|Κλείδωμα 30 ημερών|Παγκόσμια υποστήριξη κρυπτονομισμάτων|Προτεραιότητα στον έλεγχο καταθέσεων και πληρωμών|Αιτήματα ανάληψης που ελέγχονται από διαχειριστή|/ ημέρα|Πλάνο|Κεφάλαιο|Ημερήσια απόδοση|Κέρδος που αποκτήθηκε|Κλειδωμένο|Η ανάληψη ξεκλειδώθηκε|Η ανάληψη ξεκλειδώνει σε {days}η {hours}ω {minutes}λ|Το πρόγραμμα ξεκλειδώματος δεν είναι διαθέσιμο|Δεν υπάρχει ενεργό πλάνο|Ενεργό πλάνο: {plan} ({rate}% / ημέρα)|Ποσοστό: {rate}% ημερησίως|Κλείδωμα: {days} ημέρες από την έγκριση",
  },
  cs: {
    common: "Vybrat jazyk|Plány|Kalkulačka|Jak to funguje|Menu|Přihlásit se|Začít|Zpět na domovskou stránku|Odhlásit se|Vklad|Výběr|Podpora|Profil|Upozornění|Řídicí panel|Přehled|Vítejte zpět|Vítejte,|Heslo|Zapomněli jste heslo?|Přihlásit se do panelu|Vytvořit účet|Vytvořit investorský účet|Celé jméno|E-mailová adresa|E-mailová adresa nebo telefonní číslo|Telefonní číslo|Země|Potvrdit heslo|Máte již účet?|Přihlásit se",
    dashboard: "Dostupný zůstatek|Celkem investováno|Kumulovaný zisk|Stav odemknutí zisku|Aktivní plány a plán výběrů|Provést vklad|Vybrat platební síť|Kopírovat adresu|Kopírovat částku|Odeslat vklad|Nedávné vklady|Požádat o výběr|Historie žádostí o výběr|Upravit profil a platební údaje|Uložit změny profilu|Živá podpora|Zobrazit upozornění|Označit vše jako přečtené|Obnovit|Zpráva|Odeslat zprávu|Jak vám můžeme pomoci?|Žádný aktivní plán|Žádný aktivní zámek|Zatím žádné schválené plány.",
    plans: "Kalkulačka zisku|Investiční plány|Vybraný plán|Denní zisk|Denní zisk|Týdenní zisk (7 dní)|Měsíční zisk (30 dní)|Vybrat Standard|Vybrat Pro|Vybrat VIP|Vklad:|Minimální vklad:|Výběr bude možný za:|Výběr bude možný za|30 celých dní od schválení|30 celých dní|Zámek na 30 dní|Zámek na 30 dní|Globální podpora kryptoměn|Přednostní kontrola vkladů a výplat|Žádosti o výběr kontrolované správcem|/ den|Plán|Jistina|Denní výnos|Získaný zisk|Zamčeno|Výběr odemčen|Výběr bude možný za {days} d {hours} h {minutes} min|Harmonogram odemčení není dostupný|Žádný aktivní plán|Aktivní plán: {plan} ({rate}% / den)|Sazba: {rate}% denně|Zámek: {days} dní od schválení",
  },
  sv: {
    common: "Välj språk|Planer|Kalkylator|Så fungerar det|Meny|Logga in|Kom igång|Tillbaka till startsidan|Logga ut|Insättning|Uttag|Support|Profil|Aviseringar|Kontrollpanel|Översikt|Välkommen tillbaka|Välkommen,|Lösenord|Glömt lösenordet?|Logga in på kontrollpanelen|Skapa konto|Skapa investerarkonto|Fullständigt namn|E-postadress|E-postadress eller telefonnummer|Telefonnummer|Land|Bekräfta lösenord|Har du redan ett konto?|Logga in",
    dashboard: "Tillgängligt saldo|Totalt investerat|Ackumulerad vinst|Status för vinstupplåsning|Aktiva planer och uttagsschema|Gör en insättning|Välj betalningsnätverk|Kopiera adress|Kopiera belopp|Skicka insättning|Senaste insättningar|Begär uttag|Historik över uttagsbegäranden|Redigera profil och utbetalningsuppgifter|Spara profiländringar|Live-support|Visa aviseringar|Markera alla som lästa|Uppdatera|Meddelande|Skicka meddelande|Hur kan vi hjälpa dig?|Ingen aktiv plan|Inget aktivt lås|Inga godkända planer ännu.",
    plans: "Vinstkalkylator|Investeringsplaner|Vald plan|Daglig vinst|Daglig vinst|Veckovinst (7 dagar)|Månads vinst (30 dagar)|Välj Standard|Välj Pro|Välj VIP|Insättning:|Minsta insättning:|Uttag låses upp efter:|Uttag låses upp efter|30 hela dagar efter godkännande|30 hela dagar|30 dagars lås|30-dagarslås|Globalt kryptostöd|Prioriterad granskning av insättningar och utbetalningar|Uttagsbegäranden som granskas av administratör|/ dag|Plan|Kapital|Daglig avkastning|Intjänad vinst|Låst|Uttag upplåst|Uttag låses upp om {days} d {hours} h {minutes} min|Upplåsningsschema saknas|Ingen aktiv plan|Aktiv plan: {plan} ({rate}% / dag)|Ränta: {rate}% dagligen|Lås: {days} dagar från godkännande",
  },
  hu: {
    common: "Nyelv kiválasztása|Tervek|Kalkulátor|Hogyan működik|Menü|Bejelentkezés|Kezdés|Vissza a főoldalra|Kijelentkezés|Befizetés|Kifizetés|Ügyfélszolgálat|Profil|Értesítések|Vezérlőpult|Áttekintés|Üdv újra|Üdvözöljük,|Jelszó|Elfelejtette a jelszavát?|Bejelentkezés a vezérlőpultra|Fiók létrehozása|Befektetői fiók létrehozása|Teljes név|E-mail-cím|E-mail-cím vagy telefonszám|Telefonszám|Ország|Jelszó megerősítése|Már van fiókja?|Bejelentkezés",
    dashboard: "Elérhető egyenleg|Összes befektetés|Felhalmozott nyereség|Nyereség feloldási állapota|Aktív tervek és kifizetési ütemezés|Befizetés indítása|Fizetési hálózat kiválasztása|Cím másolása|Összeg másolása|Befizetés elküldése|Legutóbbi befizetések|Kifizetés igénylése|Kifizetési kérelmek előzményei|Profil és kifizetési adatok szerkesztése|Profilváltozások mentése|Élő ügyfélszolgálat|Értesítések megtekintése|Összes megjelölése olvasottként|Frissítés|Üzenet|Üzenet küldése|Miben segíthetünk?|Nincs aktív terv|Nincs aktív zárolás|Még nincs jóváhagyott terv.",
    plans: "Nyereségkalkulátor|Befektetési tervek|Kiválasztott terv|Napi nyereség|Napi nyereség|Heti nyereség (7 nap)|Havi nyereség (30 nap)|Standard kiválasztása|Pro kiválasztása|VIP kiválasztása|Befizetés:|Minimális befizetés:|A kifizetés elérhető:|A kifizetés elérhető|A jóváhagyástól számított 30 teljes nap után|30 teljes nap|30 napos zárolás|30 napos zárolás|Globális kriptotámogatás|Befizetések és kifizetések kiemelt ellenőrzése|Adminisztrátor által ellenőrzött kifizetési kérelmek|/ nap|Terv|Tőke|Napi hozam|Megszerzett nyereség|Zárolva|Kifizetés feloldva|Kifizetés {days} nap {hours} óra {minutes} perc múlva|Feloldási ütemezés nem érhető el|Nincs aktív terv|Aktív terv: {plan} ({rate}% / nap)|Ráta: napi {rate}%|Zárolás: {days} nap a jóváhagyástól",
  },
  sw: {
    common: "Chagua lugha|Mipango|Kikokotoo|Jinsi Inavyofanya Kazi|Menyu|Ingia|Anza|Rudi Nyumbani|Toka|Weka fedha|Toa fedha|Usaidizi|Wasifu|Arifa|Dashibodi|Muhtasari|Karibu tena|Karibu,|Nenosiri|Umesahau nenosiri?|Ingia kwenye dashibodi|Fungua akaunti|Fungua akaunti ya mwekezaji|Jina kamili|Anwani ya barua pepe|Barua pepe au nambari ya simu|Nambari ya simu|Nchi|Thibitisha nenosiri|Tayari una akaunti?|Ingia",
    dashboard: "Salio linalopatikana|Jumla iliyowekezwa|Faida iliyokusanywa|Hali ya kufungua faida|Mipango inayotumika na ratiba ya utoaji|Weka fedha|Chagua mtandao wa malipo|Nakili anwani|Nakili kiasi|Wasilisha amana|Amana za hivi karibuni|Omba utoaji wa fedha|Historia ya maombi ya utoaji|Hariri wasifu na maelezo ya malipo|Hifadhi mabadiliko ya wasifu|Usaidizi wa moja kwa moja|Tazama arifa|Weka zote kuwa zimesomwa|Onyesha upya|Ujumbe|Tuma ujumbe|Tunawezaje kukusaidia?|Hakuna mpango unaotumika|Hakuna kizuizi kinachotumika|Bado hakuna mipango iliyoidhinishwa.",
    plans: "Kikokotoo cha faida|Mipango ya uwekezaji|Mpango uliochaguliwa|Faida ya kila siku|Faida ya kila siku|Faida ya kila wiki (siku 7)|Faida ya kila mwezi (siku 30)|Chagua Standard|Chagua Pro|Chagua VIP|Amana:|Amana ya chini kabisa:|Utoaji unapatikana baada ya:|Utoaji unapatikana baada ya|Siku 30 kamili baada ya idhini|Siku 30 kamili|Kufungwa kwa siku 30|Kufungwa kwa siku 30|Usaidizi wa crypto duniani|Ukaguzi wa kipaumbele wa amana na malipo|Maombi ya utoaji yanayokaguliwa na msimamizi|/ siku|Mpango|Mtaji|Faida ya kila siku|Faida iliyopatikana|Imefungwa|Utoaji umefunguliwa|Utoaji unapatikana baada ya siku {days}, saa {hours}, dakika {minutes}|Ratiba ya kufungua haipatikani|Hakuna mpango unaotumika|Mpango unaotumika: {plan} ({rate}% / siku)|Kiwango: {rate}% kila siku|Kufungwa: siku {days} tangu idhini",
  },
};

Object.entries(localeRows).forEach(([language, groups]) => {
  translations[language] = translations[language] || {};
  Object.entries(groups).forEach(([group, row]) => {
    const values = row.split("|");
    const keys = localePhraseKeys[group];
    if (values.length !== keys.length) {
      throw new Error(`Translation row for ${language}/${group} has ${values.length} values; expected ${keys.length}.`);
    }
    keys.forEach((key, index) => {
      translations[language][key] = values[index];
    });
  });
});

// Additional rows complete the core UI and plan vocabulary for the remaining locales.
const additionalLocaleRows = {
  es: {
    plans: "Calculadora de ganancias|Planes de inversión|Plan seleccionado|Ganancia diaria|Ganancia diaria|Ganancia semanal (7 días)|Ganancia mensual (30 días)|Elegir Standard|Elegir Pro|Elegir VIP|Depósito:|Depósito mínimo:|Retiro disponible después de:|Retiro disponible después de|30 días completos desde la aprobación|30 días completos|Bloqueo de 30 días|Bloqueo de 30 días|Soporte global de criptomonedas|Revisión prioritaria de depósitos y pagos|Solicitudes de retiro revisadas por el administrador|/ día|Plan|Capital|Rendimiento diario|Ganancia obtenida|Bloqueado|Retiro desbloqueado|Retiro disponible en {days}d {hours}h {minutes}m|Horario de desbloqueo no disponible|Sin plan activo|Plan activo: {plan} ({rate}% / día)|Tasa: {rate}% diario|Bloqueo: {days} días desde la aprobación",
  },
  fr: {
    plans: "Calculateur de bénéfices|Plans d’investissement|Plan sélectionné|Bénéfice quotidien|Bénéfice quotidien|Bénéfice hebdomadaire (7 jours)|Bénéfice mensuel (30 jours)|Choisir Standard|Choisir Pro|Choisir VIP|Dépôt :|Dépôt minimum :|Retrait disponible après :|Retrait disponible après|30 jours complets après approbation|30 jours complets|Blocage de 30 jours|Blocage de 30 jours|Assistance crypto mondiale|Examen prioritaire des dépôts et paiements|Demandes de retrait examinées par l’administrateur|/ jour|Plan|Capital|Rendement quotidien|Bénéfice obtenu|Verrouillé|Retrait débloqué|Retrait disponible dans {days} j {hours} h {minutes} min|Calendrier de déblocage indisponible|Aucun plan actif|Plan actif : {plan} ({rate}% / jour)|Taux : {rate}% par jour|Blocage : {days} jours après approbation",
  },
  de: {
    plans: "Gewinnrechner|Anlagepläne|Ausgewählter Plan|Täglicher Gewinn|Täglicher Gewinn|Wöchentlicher Gewinn (7 Tage)|Monatlicher Gewinn (30 Tage)|Standard wählen|Pro wählen|VIP wählen|Einzahlung:|Mindesteinzahlung:|Auszahlung möglich nach:|Auszahlung möglich nach|30 volle Tage nach der Genehmigung|30 volle Tage|30-Tage-Sperre|30-Tage-Sperre|Weltweiter Krypto-Support|Bevorzugte Prüfung von Einzahlungen und Auszahlungen|Vom Administrator geprüfte Auszahlungsanträge|/ Tag|Plan|Anlagebetrag|Tägliche Rendite|Erzielter Gewinn|Gesperrt|Auszahlung freigegeben|Auszahlung in {days} T {hours} Std. {minutes} Min. möglich|Freigabezeitplan nicht verfügbar|Kein aktiver Plan|Aktiver Plan: {plan} ({rate}% / Tag)|Rate: {rate}% täglich|Sperre: {days} Tage ab Genehmigung",
  },
  pl: {
    plans: "Kalkulator zysków|Plany inwestycyjne|Wybrany plan|Dzienny zysk|Dzienny zysk|Tygodniowy zysk (7 dni)|Miesięczny zysk (30 dni)|Wybierz Standard|Wybierz Pro|Wybierz VIP|Wpłata:|Minimalna wpłata:|Wypłata dostępna po:|Wypłata dostępna po|30 pełnych dniach od zatwierdzenia|30 pełnych dni|Blokada na 30 dni|Blokada na 30 dni|Globalna obsługa kryptowalut|Priorytetowa weryfikacja wpłat i wypłat|Wnioski o wypłatę sprawdzane przez administratora|/ dzień|Plan|Kapitał|Dzienna stopa zwrotu|Wypracowany zysk|Zablokowany|Wypłata odblokowana|Wypłata dostępna za {days} d {hours} godz. {minutes} min|Harmonogram odblokowania niedostępny|Brak aktywnego planu|Aktywny plan: {plan} ({rate}% / dzień)|Stawka: {rate}% dziennie|Blokada: {days} dni od zatwierdzenia",
  },
  uk: {
    plans: "Калькулятор прибутку|Інвестиційні плани|Обраний план|Денний прибуток|Денний прибуток|Тижневий прибуток (7 днів)|Місячний прибуток (30 днів)|Обрати Standard|Обрати Pro|Обрати VIP|Депозит:|Мінімальний депозит:|Виведення доступне через:|Виведення доступне через|30 повних днів після схвалення|30 повних днів|Блокування на 30 днів|Блокування на 30 днів|Глобальна підтримка криптовалют|Пріоритетна перевірка депозитів і виплат|Запити на виведення перевіряє адміністратор|/ день|План|Основна сума|Денна дохідність|Отриманий прибуток|Заблоковано|Виведення розблоковано|Виведення буде доступне через {days} дн. {hours} год. {minutes} хв.|Графік розблокування недоступний|Немає активного плану|Активний план: {plan} ({rate}% / день)|Ставка: {rate}% щодня|Блокування: {days} днів від схвалення",
  },
  ru: {
    plans: "Калькулятор прибыли|Инвестиционные планы|Выбранный план|Ежедневная прибыль|Ежедневная прибыль|Прибыль за неделю (7 дней)|Прибыль за месяц (30 дней)|Выбрать Standard|Выбрать Pro|Выбрать VIP|Пополнение:|Минимальное пополнение:|Вывод доступен через:|Вывод доступен через|30 полных дней после одобрения|30 полных дней|Блокировка на 30 дней|Блокировка на 30 дней|Глобальная поддержка криптовалют|Приоритетная проверка пополнений и выплат|Заявки на вывод проверяются администратором|/ день|План|Основная сумма|Ежедневная доходность|Полученная прибыль|Заблокировано|Вывод разблокирован|Вывод будет доступен через {days} дн. {hours} ч. {minutes} мин.|График разблокировки недоступен|Нет активного плана|Активный план: {plan} ({rate}% / день)|Ставка: {rate}% в день|Блокировка: {days} дней после одобрения",
  },
  pt: {
    plans: "Calculadora de lucro|Planos de investimento|Plano selecionado|Lucro diário|Lucro diário|Lucro semanal (7 dias)|Lucro mensal (30 dias)|Escolher Standard|Escolher Pro|Escolher VIP|Depósito:|Depósito mínimo:|Saque disponível após:|Saque disponível após|30 dias completos após a aprovação|30 dias completos|Bloqueio de 30 dias|Bloqueio de 30 dias|Suporte global a criptomoedas|Análise prioritária de depósitos e pagamentos|Solicitações de saque analisadas pelo administrador|/ dia|Plano|Capital|Retorno diário|Lucro obtido|Bloqueado|Saque liberado|Saque disponível em {days}d {hours}h {minutes}min|Cronograma de desbloqueio indisponível|Nenhum plano ativo|Plano ativo: {plan} ({rate}% / dia)|Taxa: {rate}% ao dia|Bloqueio: {days} dias após aprovação",
  },
};

const localePlanRows = {
  it: "Calcolatore dei profitti|Piani di investimento|Piano selezionato|Profitto giornaliero|Profitto giornaliero|Profitto settimanale (7 gg)|Profitto mensile (30 gg)|Scegli Standard|Scegli Pro|Scegli VIP|Deposito:|Deposito minimo:|Prelievo disponibile dopo:|Prelievo disponibile dopo|30 giorni completi dall’approvazione|30 giorni completi|Blocco di 30 giorni|Blocco di 30 giorni|Supporto crypto globale|Revisione prioritaria di depositi e pagamenti|Richieste di prelievo esaminate dall’amministratore|/ giorno|Piano|Capitale|Rendimento giornaliero|Profitto maturato|Bloccato|Prelievo disponibile|Prelievo disponibile tra {days}g {hours}h {minutes}m|Programma di sblocco non disponibile|Nessun piano attivo|Piano attivo: {plan} ({rate}% / giorno)|Tasso: {rate}% al giorno|Blocco: {days} giorni dall’approvazione",
  es: additionalLocaleRows.es.plans,
  fr: additionalLocaleRows.fr.plans,
  de: additionalLocaleRows.de.plans,
  pl: additionalLocaleRows.pl.plans,
  uk: additionalLocaleRows.uk.plans,
  ru: additionalLocaleRows.ru.plans,
  pt: additionalLocaleRows.pt.plans,
};

Object.entries(additionalLocaleRows).forEach(([language, groups]) => {
  translations[language] = translations[language] || {};
  Object.entries(groups).forEach(([group, row]) => {
    const values = row.split("|");
    const keys = localePhraseKeys[group];
    if (values.length !== keys.length) {
      throw new Error(`Translation row for ${language}/${group} has ${values.length} values; expected ${keys.length}.`);
    }
    keys.forEach((key, index) => {
      translations[language][key] = values[index];
    });
  });
});

// Plan labels, lock rules, and countdowns share these keys so both static cards and live dashboard output translate together.
const localePlanKeys = localePhraseKeys.plans;
Object.entries(localePlanRows).forEach(([language, row]) => {
  const values = row.split("|");
  if (values.length !== localePlanKeys.length) {
    throw new Error(`Plan translation row for ${language} has ${values.length} values; expected ${localePlanKeys.length}.`);
  }
  translations[language] = translations[language] || {};
  localePlanKeys.forEach((key, index) => {
    translations[language][key] = values[index];
  });
});

const localizedStandardPlanName = {
  es: "Estándar", fr: "Standard", de: "Standard", pt: "Padrão", it: "Standard",
  nl: "Standaard", pl: "Standardowy", uk: "Стандартний", ru: "Стандартный", tr: "Standart",
  ar: "قياسي", hi: "मानक", bn: "স্ট্যান্ডার্ড", ur: "معیاری", zh: "标准", ja: "スタンダード",
  ko: "스탠더드", vi: "Tiêu chuẩn", th: "มาตรฐาน", id: "Standar", ms: "Standard",
  tl: "Pamantayan", ro: "Standard", el: "Τυπικό", cs: "Standardní", sv: "Standard",
  hu: "Standard", sw: "Kawaida",
};
Object.entries(localizedStandardPlanName).forEach(([language, name]) => {
  translations[language].Standard = name;
});

// Compound plan titles preserve natural word order across languages.
const localizedPlanTitles = {
  es: { "Standard Plan": "Plan Estándar", "Pro Plan": "Plan Pro", "VIP Plan": "Plan VIP" },
  fr: { "Standard Plan": "Offre Standard", "Pro Plan": "Offre Pro", "VIP Plan": "Offre VIP" },
  de: { "Standard Plan": "Standard-Plan", "Pro Plan": "Pro-Plan", "VIP Plan": "VIP-Plan" },
  pt: { "Standard Plan": "Plano Padrão", "Pro Plan": "Plano Pro", "VIP Plan": "Plano VIP" },
  it: { "Standard Plan": "Piano Standard", "Pro Plan": "Piano Pro", "VIP Plan": "Piano VIP" },
  nl: { "Standard Plan": "Standaardplan", "Pro Plan": "Pro-plan", "VIP Plan": "VIP-plan" },
  pl: { "Standard Plan": "Plan Standardowy", "Pro Plan": "Plan Pro", "VIP Plan": "Plan VIP" },
  uk: { "Standard Plan": "План «Стандарт»", "Pro Plan": "План Pro", "VIP Plan": "План VIP" },
  ru: { "Standard Plan": "План «Стандартный»", "Pro Plan": "План Pro", "VIP Plan": "План VIP" },
  tr: { "Standard Plan": "Standart Planı", "Pro Plan": "Pro Planı", "VIP Plan": "VIP Planı" },
  ar: { "Standard Plan": "الخطة القياسية", "Pro Plan": "خطة Pro", "VIP Plan": "خطة VIP" },
  hi: { "Standard Plan": "मानक योजना", "Pro Plan": "Pro योजना", "VIP Plan": "VIP योजना" },
  bn: { "Standard Plan": "স্ট্যান্ডার্ড পরিকল্পনা", "Pro Plan": "প্রো পরিকল্পনা", "VIP Plan": "ভিআইপি পরিকল্পনা" },
  ur: { "Standard Plan": "معیاری منصوبہ", "Pro Plan": "Pro منصوبہ", "VIP Plan": "VIP منصوبہ" },
  zh: { "Standard Plan": "标准计划", "Pro Plan": "Pro 计划", "VIP Plan": "VIP 计划" },
  ja: { "Standard Plan": "スタンダードプラン", "Pro Plan": "Proプラン", "VIP Plan": "VIPプラン" },
  ko: { "Standard Plan": "스탠더드 플랜", "Pro Plan": "Pro 플랜", "VIP Plan": "VIP 플랜" },
  vi: { "Standard Plan": "Gói Tiêu chuẩn", "Pro Plan": "Gói Pro", "VIP Plan": "Gói VIP" },
  th: { "Standard Plan": "แผนมาตรฐาน", "Pro Plan": "แผน Pro", "VIP Plan": "แผน VIP" },
  id: { "Standard Plan": "Paket Standar", "Pro Plan": "Paket Pro", "VIP Plan": "Paket VIP" },
  ms: { "Standard Plan": "Pelan Standard", "Pro Plan": "Pelan Pro", "VIP Plan": "Pelan VIP" },
  tl: { "Standard Plan": "Karaniwang Plano", "Pro Plan": "Pro na Plano", "VIP Plan": "VIP na Plano" },
  ro: { "Standard Plan": "Plan Standard", "Pro Plan": "Plan Pro", "VIP Plan": "Plan VIP" },
  el: { "Standard Plan": "Τυπικό πρόγραμμα", "Pro Plan": "Πρόγραμμα Pro", "VIP Plan": "Πρόγραμμα VIP" },
  cs: { "Standard Plan": "Standardní plán", "Pro Plan": "Pro plán", "VIP Plan": "VIP plán" },
  sv: { "Standard Plan": "Standardplan", "Pro Plan": "Pro-plan", "VIP Plan": "VIP-plan" },
  hu: { "Standard Plan": "Standard csomag", "Pro Plan": "Pro csomag", "VIP Plan": "VIP csomag" },
  sw: { "Standard Plan": "Mpango wa Kawaida", "Pro Plan": "Mpango wa Pro", "VIP Plan": "Mpango wa VIP" },
};
Object.entries(localizedPlanTitles).forEach(([language, phrases]) => {
  Object.assign(translations[language], phrases);
});

const localizedAlertPhrases = {
  es: {
    "Latest account alert": "Última alerta de la cuenta", "No recent alerts": "No hay alertas recientes",
    "Account updates will appear here.": "Las novedades de la cuenta aparecerán aquí.",
    "No alerts yet": "Aún no hay alertas", New: "Nueva", Read: "Leída",
    "Mark read": "Marcar como leída", "Account alert": "Alerta de la cuenta",
  },
  fr: {
    "Latest account alert": "Dernière alerte du compte", "No recent alerts": "Aucune alerte récente",
    "Account updates will appear here.": "Les actualités du compte apparaîtront ici.",
    "No alerts yet": "Aucune alerte pour le moment", New: "Nouvelle", Read: "Lue",
    "Mark read": "Marquer comme lue", "Account alert": "Alerte du compte",
  },
  de: {
    "Latest account alert": "Neueste Kontobenachrichtigung", "No recent alerts": "Keine aktuellen Benachrichtigungen",
    "Account updates will appear here.": "Kontoaktualisierungen erscheinen hier.",
    "No alerts yet": "Noch keine Benachrichtigungen", New: "Neu", Read: "Gelesen",
    "Mark read": "Als gelesen markieren", "Account alert": "Kontobenachrichtigung",
  },
  pt: {
    "Latest account alert": "Alerta mais recente da conta", "No recent alerts": "Nenhum alerta recente",
    "Account updates will appear here.": "As atualizações da conta aparecerão aqui.",
    "No alerts yet": "Ainda não há alertas", New: "Nova", Read: "Lida",
    "Mark read": "Marcar como lida", "Account alert": "Alerta da conta",
  },
  it: {
    "Latest account alert": "Ultimo avviso dell’account", "No recent alerts": "Nessun avviso recente",
    "Account updates will appear here.": "Gli aggiornamenti dell’account appariranno qui.",
    "No alerts yet": "Nessun avviso per ora", New: "Nuovo", Read: "Letto",
    "Mark read": "Segna come letto", "Account alert": "Avviso dell’account",
  },
  nl: {
    "Latest account alert": "Laatste accountmelding", "No recent alerts": "Geen recente meldingen",
    "Account updates will appear here.": "Accountupdates verschijnen hier.",
    "No alerts yet": "Nog geen meldingen", New: "Nieuw", Read: "Gelezen",
    "Mark read": "Markeren als gelezen", "Account alert": "Accountmelding",
  },
  pl: {
    "Latest account alert": "Najnowszy alert konta", "No recent alerts": "Brak najnowszych alertów",
    "Account updates will appear here.": "Aktualizacje konta pojawią się tutaj.",
    "No alerts yet": "Nie ma jeszcze alertów", New: "Nowy", Read: "Przeczytany",
    "Mark read": "Oznacz jako przeczytany", "Account alert": "Alert konta",
  },
  uk: {
    "Latest account alert": "Останнє сповіщення облікового запису", "No recent alerts": "Нещодавніх сповіщень немає",
    "Account updates will appear here.": "Тут з’являтимуться оновлення облікового запису.",
    "No alerts yet": "Сповіщень поки немає", New: "Нове", Read: "Прочитано",
    "Mark read": "Позначити як прочитане", "Account alert": "Сповіщення облікового запису",
  },
  ru: {
    "Latest account alert": "Последнее уведомление аккаунта", "No recent alerts": "Недавних уведомлений нет",
    "Account updates will appear here.": "Здесь будут отображаться обновления аккаунта.",
    "No alerts yet": "Уведомлений пока нет", New: "Новое", Read: "Прочитано",
    "Mark read": "Отметить как прочитанное", "Account alert": "Уведомление аккаунта",
  },
  tr: {
    "Latest account alert": "Son hesap bildirimi", "No recent alerts": "Yakın zamanda bildirim yok",
    "Account updates will appear here.": "Hesap güncellemeleri burada görünecek.",
    "No alerts yet": "Henüz bildirim yok", New: "Yeni", Read: "Okundu",
    "Mark read": "Okundu olarak işaretle", "Account alert": "Hesap bildirimi",
  },
  ar: {
    "Latest account alert": "أحدث تنبيه للحساب", "No recent alerts": "لا توجد تنبيهات حديثة",
    "Account updates will appear here.": "ستظهر تحديثات الحساب هنا.",
    "No alerts yet": "لا توجد تنبيهات بعد", New: "جديد", Read: "مقروء",
    "Mark read": "وضع علامة مقروء", "Account alert": "تنبيه الحساب",
  },
  hi: {
    "Latest account alert": "नवीनतम खाता सूचना", "No recent alerts": "हाल की कोई सूचना नहीं",
    "Account updates will appear here.": "खाते के अपडेट यहाँ दिखाई देंगे।",
    "No alerts yet": "अभी कोई सूचना नहीं", New: "नई", Read: "पढ़ी गई",
    "Mark read": "पढ़ा हुआ चिह्नित करें", "Account alert": "खाता सूचना",
  },
  bn: {
    "Latest account alert": "সর্বশেষ অ্যাকাউন্ট সতর্কতা", "No recent alerts": "সাম্প্রতিক কোনো সতর্কতা নেই",
    "Account updates will appear here.": "অ্যাকাউন্টের আপডেট এখানে দেখা যাবে।",
    "No alerts yet": "এখনও কোনো সতর্কতা নেই", New: "নতুন", Read: "পঠিত",
    "Mark read": "পঠিত হিসেবে চিহ্নিত করুন", "Account alert": "অ্যাকাউন্ট সতর্কতা",
  },
  ur: {
    "Latest account alert": "اکاؤنٹ کی تازہ ترین اطلاع", "No recent alerts": "حالیہ کوئی اطلاع نہیں",
    "Account updates will appear here.": "اکاؤنٹ کی تازہ کاریاں یہاں دکھائی جائیں گی۔",
    "No alerts yet": "ابھی کوئی اطلاع نہیں", New: "نئی", Read: "پڑھی گئی",
    "Mark read": "پڑھی ہوئی نشان زد کریں", "Account alert": "اکاؤنٹ کی اطلاع",
  },
  zh: {
    "Latest account alert": "最新账户提醒", "No recent alerts": "暂无近期提醒",
    "Account updates will appear here.": "账户更新将显示在这里。",
    "No alerts yet": "暂无提醒", New: "新", Read: "已读",
    "Mark read": "标记为已读", "Account alert": "账户提醒",
  },
  ja: {
    "Latest account alert": "最新のアカウント通知", "No recent alerts": "最近の通知はありません",
    "Account updates will appear here.": "アカウントの更新情報がここに表示されます。",
    "No alerts yet": "通知はまだありません", New: "新着", Read: "既読",
    "Mark read": "既読にする", "Account alert": "アカウント通知",
  },
  ko: {
    "Latest account alert": "최근 계정 알림", "No recent alerts": "최근 알림이 없습니다",
    "Account updates will appear here.": "계정 업데이트가 여기에 표시됩니다.",
    "No alerts yet": "아직 알림이 없습니다", New: "새 알림", Read: "읽음",
    "Mark read": "읽음으로 표시", "Account alert": "계정 알림",
  },
  vi: {
    "Latest account alert": "Thông báo tài khoản mới nhất", "No recent alerts": "Không có thông báo gần đây",
    "Account updates will appear here.": "Cập nhật tài khoản sẽ xuất hiện tại đây.",
    "No alerts yet": "Chưa có thông báo", New: "Mới", Read: "Đã đọc",
    "Mark read": "Đánh dấu đã đọc", "Account alert": "Thông báo tài khoản",
  },
  th: {
    "Latest account alert": "การแจ้งเตือนบัญชีล่าสุด", "No recent alerts": "ไม่มีการแจ้งเตือนล่าสุด",
    "Account updates will appear here.": "การอัปเดตบัญชีจะแสดงที่นี่",
    "No alerts yet": "ยังไม่มีการแจ้งเตือน", New: "ใหม่", Read: "อ่านแล้ว",
    "Mark read": "ทำเครื่องหมายว่าอ่านแล้ว", "Account alert": "การแจ้งเตือนบัญชี",
  },
  id: {
    "Latest account alert": "Peringatan akun terbaru", "No recent alerts": "Tidak ada peringatan terbaru",
    "Account updates will appear here.": "Pembaruan akun akan muncul di sini.",
    "No alerts yet": "Belum ada peringatan", New: "Baru", Read: "Dibaca",
    "Mark read": "Tandai telah dibaca", "Account alert": "Peringatan akun",
  },
  ms: {
    "Latest account alert": "Makluman akaun terkini", "No recent alerts": "Tiada makluman terkini",
    "Account updates will appear here.": "Kemas kini akaun akan dipaparkan di sini.",
    "No alerts yet": "Belum ada makluman", New: "Baharu", Read: "Dibaca",
    "Mark read": "Tandakan telah dibaca", "Account alert": "Makluman akaun",
  },
  tl: {
    "Latest account alert": "Pinakabagong alert ng account", "No recent alerts": "Walang kamakailang alert",
    "Account updates will appear here.": "Dito lalabas ang mga update ng account.",
    "No alerts yet": "Wala pang alert", New: "Bago", Read: "Nabasa",
    "Mark read": "Markahang nabasa", "Account alert": "Alert ng account",
  },
  ro: {
    "Latest account alert": "Cea mai recentă alertă a contului", "No recent alerts": "Nu există alerte recente",
    "Account updates will appear here.": "Actualizările contului vor apărea aici.",
    "No alerts yet": "Nu există încă alerte", New: "Nouă", Read: "Citită",
    "Mark read": "Marchează ca citită", "Account alert": "Alertă de cont",
  },
  el: {
    "Latest account alert": "Τελευταία ειδοποίηση λογαριασμού", "No recent alerts": "Δεν υπάρχουν πρόσφατες ειδοποιήσεις",
    "Account updates will appear here.": "Οι ενημερώσεις λογαριασμού θα εμφανίζονται εδώ.",
    "No alerts yet": "Δεν υπάρχουν ακόμη ειδοποιήσεις", New: "Νέα", Read: "Διαβάστηκε",
    "Mark read": "Σήμανση ως αναγνωσμένο", "Account alert": "Ειδοποίηση λογαριασμού",
  },
  cs: {
    "Latest account alert": "Nejnovější upozornění účtu", "No recent alerts": "Žádná nedávná upozornění",
    "Account updates will appear here.": "Aktualizace účtu se zobrazí zde.",
    "No alerts yet": "Zatím žádná upozornění", New: "Nové", Read: "Přečteno",
    "Mark read": "Označit jako přečtené", "Account alert": "Upozornění účtu",
  },
  sv: {
    "Latest account alert": "Senaste kontovarningen", "No recent alerts": "Inga aktuella varningar",
    "Account updates will appear here.": "Kontouppdateringar visas här.",
    "No alerts yet": "Inga varningar ännu", New: "Ny", Read: "Läst",
    "Mark read": "Markera som läst", "Account alert": "Kontovarning",
  },
  hu: {
    "Latest account alert": "Legutóbbi fiókértesítés", "No recent alerts": "Nincs új értesítés",
    "Account updates will appear here.": "A fiók frissítései itt jelennek meg.",
    "No alerts yet": "Még nincsenek értesítések", New: "Új", Read: "Olvasott",
    "Mark read": "Megjelölés olvasottként", "Account alert": "Fiókértesítés",
  },
  sw: {
    "Latest account alert": "Arifa ya hivi karibuni ya akaunti", "No recent alerts": "Hakuna arifa za hivi karibuni",
    "Account updates will appear here.": "Masasisho ya akaunti yataonekana hapa.",
    "No alerts yet": "Bado hakuna arifa", New: "Mpya", Read: "Imesomwa",
    "Mark read": "Weka alama kuwa imesomwa", "Account alert": "Arifa ya akaunti",
  },
};
Object.entries(localizedAlertPhrases).forEach(([language, phrases]) => {
  Object.assign(translations[language], phrases);
});

const localizedRecordPhrases = {
  es: { Status: "Estado", Date: "Fecha", Receipt: "Comprobante", Tier: "Nivel", Network: "Red", Approved: "Aprobado", Pending: "Pendiente", Rejected: "Rechazado" },
  fr: { Status: "Statut", Date: "Date", Receipt: "Reçu", Tier: "Niveau", Network: "Réseau", Approved: "Approuvé", Pending: "En attente", Rejected: "Refusé" },
  de: { Status: "Status", Date: "Datum", Receipt: "Beleg", Tier: "Stufe", Network: "Netzwerk", Approved: "Genehmigt", Pending: "Ausstehend", Rejected: "Abgelehnt" },
  pt: { Status: "Status", Date: "Data", Receipt: "Comprovativo", Tier: "Nível", Network: "Rede", Approved: "Aprovado", Pending: "Pendente", Rejected: "Rejeitado" },
  it: { Status: "Stato", Date: "Data", Receipt: "Ricevuta", Tier: "Livello", Network: "Rete", Approved: "Approvato", Pending: "In attesa", Rejected: "Rifiutato" },
  nl: { Status: "Status", Date: "Datum", Receipt: "Bewijs", Tier: "Niveau", Network: "Netwerk", Approved: "Goedgekeurd", Pending: "In behandeling", Rejected: "Afgewezen" },
  pl: { Status: "Status", Date: "Data", Receipt: "Potwierdzenie", Tier: "Poziom", Network: "Sieć", Approved: "Zatwierdzono", Pending: "Oczekuje", Rejected: "Odrzucono" },
  uk: { Status: "Статус", Date: "Дата", Receipt: "Квитанція", Tier: "Рівень", Network: "Мережа", Approved: "Схвалено", Pending: "Очікує", Rejected: "Відхилено" },
  ru: { Status: "Статус", Date: "Дата", Receipt: "Квитанция", Tier: "Уровень", Network: "Сеть", Approved: "Одобрено", Pending: "Ожидает", Rejected: "Отклонено" },
  tr: { Status: "Durum", Date: "Tarih", Receipt: "Makbuz", Tier: "Seviye", Network: "Ağ", Approved: "Onaylandı", Pending: "Beklemede", Rejected: "Reddedildi" },
  ar: { Status: "الحالة", Date: "التاريخ", Receipt: "الإيصال", Tier: "الفئة", Network: "الشبكة", Approved: "تمت الموافقة", Pending: "قيد الانتظار", Rejected: "مرفوض" },
  hi: { Status: "स्थिति", Date: "तारीख", Receipt: "रसीद", Tier: "स्तर", Network: "नेटवर्क", Approved: "स्वीकृत", Pending: "लंबित", Rejected: "अस्वीकृत" },
  bn: { Status: "অবস্থা", Date: "তারিখ", Receipt: "রসিদ", Tier: "স্তর", Network: "নেটওয়ার্ক", Approved: "অনুমোদিত", Pending: "অপেক্ষমাণ", Rejected: "প্রত্যাখ্যাত" },
  ur: { Status: "حالت", Date: "تاریخ", Receipt: "رسید", Tier: "درجہ", Network: "نیٹ ورک", Approved: "منظور شدہ", Pending: "زیرِ التوا", Rejected: "مسترد" },
  zh: { Status: "状态", Date: "日期", Receipt: "收据", Tier: "等级", Network: "网络", Approved: "已批准", Pending: "处理中", Rejected: "已拒绝" },
  ja: { Status: "ステータス", Date: "日付", Receipt: "領収書", Tier: "プラン", Network: "ネットワーク", Approved: "承認済み", Pending: "保留中", Rejected: "却下" },
  ko: { Status: "상태", Date: "날짜", Receipt: "영수증", Tier: "등급", Network: "네트워크", Approved: "승인됨", Pending: "대기 중", Rejected: "거부됨" },
  vi: { Status: "Trạng thái", Date: "Ngày", Receipt: "Biên nhận", Tier: "Cấp", Network: "Mạng", Approved: "Đã duyệt", Pending: "Đang chờ", Rejected: "Đã từ chối" },
  th: { Status: "สถานะ", Date: "วันที่", Receipt: "ใบเสร็จ", Tier: "ระดับ", Network: "เครือข่าย", Approved: "อนุมัติแล้ว", Pending: "รอดำเนินการ", Rejected: "ปฏิเสธแล้ว" },
  id: { Status: "Status", Date: "Tanggal", Receipt: "Bukti", Tier: "Tingkat", Network: "Jaringan", Approved: "Disetujui", Pending: "Menunggu", Rejected: "Ditolak" },
  ms: { Status: "Status", Date: "Tarikh", Receipt: "Resit", Tier: "Tahap", Network: "Rangkaian", Approved: "Diluluskan", Pending: "Menunggu", Rejected: "Ditolak" },
  tl: { Status: "Katayuan", Date: "Petsa", Receipt: "Resibo", Tier: "Antas", Network: "Network", Approved: "Naaprubahan", Pending: "Nakabinbin", Rejected: "Tinanggihan" },
  ro: { Status: "Stare", Date: "Dată", Receipt: "Chitanță", Tier: "Nivel", Network: "Rețea", Approved: "Aprobat", Pending: "În așteptare", Rejected: "Respins" },
  el: { Status: "Κατάσταση", Date: "Ημερομηνία", Receipt: "Απόδειξη", Tier: "Επίπεδο", Network: "Δίκτυο", Approved: "Εγκρίθηκε", Pending: "Σε αναμονή", Rejected: "Απορρίφθηκε" },
  cs: { Status: "Stav", Date: "Datum", Receipt: "Potvrzení", Tier: "Úroveň", Network: "Síť", Approved: "Schváleno", Pending: "Čeká", Rejected: "Zamítnuto" },
  sv: { Status: "Status", Date: "Datum", Receipt: "Kvitto", Tier: "Nivå", Network: "Nätverk", Approved: "Godkänd", Pending: "Väntar", Rejected: "Avvisad" },
  hu: { Status: "Állapot", Date: "Dátum", Receipt: "Bizonylat", Tier: "Szint", Network: "Hálózat", Approved: "Jóváhagyva", Pending: "Függőben", Rejected: "Elutasítva" },
  sw: { Status: "Hali", Date: "Tarehe", Receipt: "Risiti", Tier: "Kiwango", Network: "Mtandao", Approved: "Imeidhinishwa", Pending: "Inasubiri", Rejected: "Imekataliwa" },
};
Object.entries(localizedRecordPhrases).forEach(([language, phrases]) => {
  Object.assign(translations[language], phrases);
});

const localizedAmountLabels = {
  es: { Amount: "Importe", "USD / Crypto Amount": "Importe en USD / criptomoneda" },
  fr: { Amount: "Montant", "USD / Crypto Amount": "Montant USD / crypto" },
  de: { Amount: "Betrag", "USD / Crypto Amount": "USD-/Kryptobetrag" },
  pt: { Amount: "Valor", "USD / Crypto Amount": "Valor em USD / criptomoeda" },
  it: { Amount: "Importo", "USD / Crypto Amount": "Importo USD / criptovaluta" },
  nl: { Amount: "Bedrag", "USD / Crypto Amount": "Bedrag in USD / crypto" },
  pl: { Amount: "Kwota", "USD / Crypto Amount": "Kwota w USD / kryptowalucie" },
  uk: { Amount: "Сума", "USD / Crypto Amount": "Сума в USD / криптовалюті" },
  ru: { Amount: "Сумма", "USD / Crypto Amount": "Сумма в USD / криптовалюте" },
  tr: { Amount: "Tutar", "USD / Crypto Amount": "USD / kripto tutarı" },
  ar: { Amount: "المبلغ", "USD / Crypto Amount": "المبلغ بالدولار / العملة الرقمية" },
  hi: { Amount: "राशि", "USD / Crypto Amount": "USD / क्रिप्टो राशि" },
  bn: { Amount: "পরিমাণ", "USD / Crypto Amount": "USD / ক্রিপ্টো পরিমাণ" },
  ur: { Amount: "رقم", "USD / Crypto Amount": "USD / کرپٹو رقم" },
  zh: { Amount: "金额", "USD / Crypto Amount": "美元 / 加密货币金额" },
  ja: { Amount: "金額", "USD / Crypto Amount": "USD / 暗号資産の金額" },
  ko: { Amount: "금액", "USD / Crypto Amount": "USD / 암호화폐 금액" },
  vi: { Amount: "Số tiền", "USD / Crypto Amount": "Số tiền USD / tiền mã hóa" },
  th: { Amount: "จำนวนเงิน", "USD / Crypto Amount": "จำนวนเงิน USD / คริปโต" },
  id: { Amount: "Jumlah", "USD / Crypto Amount": "Jumlah USD / kripto" },
  ms: { Amount: "Jumlah", "USD / Crypto Amount": "Jumlah USD / kripto" },
  tl: { Amount: "Halaga", "USD / Crypto Amount": "Halaga sa USD / crypto" },
  ro: { Amount: "Sumă", "USD / Crypto Amount": "Sumă în USD / criptomonedă" },
  el: { Amount: "Ποσό", "USD / Crypto Amount": "Ποσό USD / κρυπτονομίσματος" },
  cs: { Amount: "Částka", "USD / Crypto Amount": "Částka v USD / kryptoměně" },
  sv: { Amount: "Belopp", "USD / Crypto Amount": "Belopp i USD / krypto" },
  hu: { Amount: "Összeg", "USD / Crypto Amount": "USD / kripto összeg" },
  sw: { Amount: "Kiasi", "USD / Crypto Amount": "Kiasi cha USD / sarafu ya kidijitali" },
};
Object.entries(localizedAmountLabels).forEach(([language, phrases]) => {
  Object.assign(translations[language], phrases);
});

const localizedDashboardCopy = {
  es: {
    "Ready for allocation or withdrawal": "Disponible para asignar o retirar",
    "Profit posts every 24 hours from approval": "Las ganancias se registran cada 24 horas desde la aprobación",
    "No approved deposit profit yet": "Aún no hay ganancias de depósitos aprobados",
    "Send payment to the wallet address shown, then upload your transaction receipt.": "Envía el pago a la dirección de cartera indicada y luego sube el comprobante de la transacción.",
    "Select an individual plan marked": "Selecciona un plan individual marcado como",
    "Requests remain pending until an administrator reviews them.": "Las solicitudes quedan pendientes hasta que un administrador las revise.",
  },
  fr: {
    "Ready for allocation or withdrawal": "Disponible pour placement ou retrait",
    "Profit posts every 24 hours from approval": "Les bénéfices sont crédités toutes les 24 heures après approbation",
    "No approved deposit profit yet": "Aucun bénéfice de dépôt approuvé pour le moment",
    "Send payment to the wallet address shown, then upload your transaction receipt.": "Envoyez le paiement à l’adresse de portefeuille affichée, puis téléversez le reçu de transaction.",
    "Select an individual plan marked": "Sélectionnez un plan individuel indiqué comme",
    "Requests remain pending until an administrator reviews them.": "Les demandes restent en attente jusqu’à leur examen par un administrateur.",
  },
  de: {
    "Ready for allocation or withdrawal": "Für Anlage oder Auszahlung verfügbar",
    "Profit posts every 24 hours from approval": "Gewinne werden ab Genehmigung alle 24 Stunden gutgeschrieben",
    "No approved deposit profit yet": "Noch keine Gewinne aus genehmigten Einzahlungen",
    "Send payment to the wallet address shown, then upload your transaction receipt.": "Sende die Zahlung an die angezeigte Wallet-Adresse und lade anschließend den Transaktionsbeleg hoch.",
    "Select an individual plan marked": "Wähle einen einzelnen Plan mit dem Status",
    "Requests remain pending until an administrator reviews them.": "Anträge bleiben ausstehend, bis sie von einem Administrator geprüft wurden.",
  },
  pt: {
    "Ready for allocation or withdrawal": "Disponível para alocação ou saque",
    "Profit posts every 24 hours from approval": "O lucro é lançado a cada 24 horas após a aprovação",
    "No approved deposit profit yet": "Ainda não há lucro de depósitos aprovados",
    "Send payment to the wallet address shown, then upload your transaction receipt.": "Envie o pagamento para o endereço da carteira exibido e depois carregue o comprovante da transação.",
    "Select an individual plan marked": "Selecione um plano individual marcado como",
    "Requests remain pending until an administrator reviews them.": "As solicitações ficam pendentes até serem analisadas por um administrador.",
  },
  it: {
    "Ready for allocation or withdrawal": "Disponibile per allocazione o prelievo",
    "Profit posts every 24 hours from approval": "I profitti vengono accreditati ogni 24 ore dall’approvazione",
    "No approved deposit profit yet": "Nessun profitto da depositi approvati per ora",
    "Send payment to the wallet address shown, then upload your transaction receipt.": "Invia il pagamento all’indirizzo del wallet indicato, quindi carica la ricevuta della transazione.",
    "Select an individual plan marked": "Seleziona un singolo piano contrassegnato come",
    "Requests remain pending until an administrator reviews them.": "Le richieste restano in sospeso fino alla revisione di un amministratore.",
  },
  nl: {
    "Ready for allocation or withdrawal": "Beschikbaar voor toewijzing of opname",
    "Profit posts every 24 hours from approval": "Winst wordt vanaf goedkeuring elke 24 uur bijgeschreven",
    "No approved deposit profit yet": "Nog geen winst uit goedgekeurde stortingen",
    "Send payment to the wallet address shown, then upload your transaction receipt.": "Stuur de betaling naar het getoonde walletadres en upload daarna het transactie-ontvangstbewijs.",
    "Select an individual plan marked": "Selecteer een afzonderlijk plan met de status",
    "Requests remain pending until an administrator reviews them.": "Verzoeken blijven in behandeling totdat een beheerder ze heeft beoordeeld.",
  },
  pl: {
    "Ready for allocation or withdrawal": "Dostępne do alokacji lub wypłaty",
    "Profit posts every 24 hours from approval": "Zysk jest naliczany co 24 godziny od zatwierdzenia",
    "No approved deposit profit yet": "Brak zysku z zatwierdzonych wpłat",
    "Send payment to the wallet address shown, then upload your transaction receipt.": "Wyślij płatność na podany adres portfela, a następnie prześlij potwierdzenie transakcji.",
    "Select an individual plan marked": "Wybierz pojedynczy plan oznaczony jako",
    "Requests remain pending until an administrator reviews them.": "Wnioski pozostają oczekujące na sprawdzenie przez administratora.",
  },
  uk: {
    "Ready for allocation or withdrawal": "Доступно для розподілу або виведення",
    "Profit posts every 24 hours from approval": "Прибуток нараховується кожні 24 години після схвалення",
    "No approved deposit profit yet": "Нарахувань за схваленими депозитами ще немає",
    "Send payment to the wallet address shown, then upload your transaction receipt.": "Надішліть оплату на вказану адресу гаманця, а потім завантажте квитанцію транзакції.",
    "Select an individual plan marked": "Виберіть окремий план зі статусом",
    "Requests remain pending until an administrator reviews them.": "Запити залишаються очікуваними, доки їх не перевірить адміністратор.",
  },
  ru: {
    "Ready for allocation or withdrawal": "Доступно для распределения или вывода",
    "Profit posts every 24 hours from approval": "Прибыль начисляется каждые 24 часа после одобрения",
    "No approved deposit profit yet": "Прибыли по одобренным депозитам пока нет",
    "Send payment to the wallet address shown, then upload your transaction receipt.": "Отправьте платеж на указанный адрес кошелька, затем загрузите квитанцию о транзакции.",
    "Select an individual plan marked": "Выберите отдельный план со статусом",
    "Requests remain pending until an administrator reviews them.": "Заявки ожидают рассмотрения администратором.",
  },
  tr: {
    "Ready for allocation or withdrawal": "Tahsis veya çekim için kullanılabilir",
    "Profit posts every 24 hours from approval": "Kâr, onaydan itibaren her 24 saatte bir hesaba yansır",
    "No approved deposit profit yet": "Henüz onaylı yatırımlardan kâr yok",
    "Send payment to the wallet address shown, then upload your transaction receipt.": "Ödemeyi gösterilen cüzdan adresine gönderin ve ardından işlem makbuzunu yükleyin.",
    "Select an individual plan marked": "Şu şekilde işaretlenmiş tek bir plan seçin:",
    "Requests remain pending until an administrator reviews them.": "Talepler yönetici inceleyene kadar beklemede kalır.",
  },
  ar: {
    "Ready for allocation or withdrawal": "متاح للتخصيص أو السحب",
    "Profit posts every 24 hours from approval": "تُضاف الأرباح كل 24 ساعة بعد الموافقة",
    "No approved deposit profit yet": "لا توجد أرباح من الإيداعات المعتمدة بعد",
    "Send payment to the wallet address shown, then upload your transaction receipt.": "أرسل الدفعة إلى عنوان المحفظة المعروض، ثم ارفع إيصال المعاملة.",
    "Select an individual plan marked": "اختر خطة منفردة تحمل الحالة",
    "Requests remain pending until an administrator reviews them.": "تظل الطلبات معلقة حتى يراجعها المسؤول.",
  },
  hi: {
    "Ready for allocation or withdrawal": "आवंटन या निकासी के लिए उपलब्ध",
    "Profit posts every 24 hours from approval": "अनुमोदन के बाद हर 24 घंटे में लाभ जोड़ा जाता है",
    "No approved deposit profit yet": "अभी तक स्वीकृत जमा से कोई लाभ नहीं",
    "Send payment to the wallet address shown, then upload your transaction receipt.": "दिखाए गए वॉलेट पते पर भुगतान भेजें, फिर लेन-देन की रसीद अपलोड करें।",
    "Select an individual plan marked": "ऐसी व्यक्तिगत योजना चुनें जिस पर",
    "Requests remain pending until an administrator reviews them.": "व्यवस्थापक की समीक्षा तक अनुरोध लंबित रहेंगे।",
  },
  bn: {
    "Ready for allocation or withdrawal": "বিনিয়োগ বা উত্তোলনের জন্য উপলভ্য",
    "Profit posts every 24 hours from approval": "অনুমোদনের পর প্রতি ২৪ ঘণ্টায় মুনাফা যোগ হয়",
    "No approved deposit profit yet": "অনুমোদিত জমা থেকে এখনও কোনো মুনাফা নেই",
    "Send payment to the wallet address shown, then upload your transaction receipt.": "দেখানো ওয়ালেট ঠিকানায় পেমেন্ট পাঠান, তারপর লেনদেনের রসিদ আপলোড করুন।",
    "Select an individual plan marked": "এমন একটি পৃথক পরিকল্পনা নির্বাচন করুন যার পাশে",
    "Requests remain pending until an administrator reviews them.": "প্রশাসক পর্যালোচনা না করা পর্যন্ত অনুরোধ অপেক্ষমাণ থাকবে।",
  },
  ur: {
    "Ready for allocation or withdrawal": "مختص کرنے یا نکلوانے کے لیے دستیاب",
    "Profit posts every 24 hours from approval": "منظوری کے بعد ہر 24 گھنٹے میں منافع درج ہوتا ہے",
    "No approved deposit profit yet": "منظور شدہ جمع رقم سے ابھی کوئی منافع نہیں",
    "Send payment to the wallet address shown, then upload your transaction receipt.": "ادائیگی دکھائے گئے والیٹ پتے پر بھیجیں، پھر لین دین کی رسید اپ لوڈ کریں۔",
    "Select an individual plan marked": "ایسا انفرادی منصوبہ منتخب کریں جس پر",
    "Requests remain pending until an administrator reviews them.": "منتظم کے جائزے تک درخواستیں زیرِ التوا رہیں گی۔",
  },
  zh: {
    "Ready for allocation or withdrawal": "可用于配置或提现",
    "Profit posts every 24 hours from approval": "批准后每 24 小时计入一次收益",
    "No approved deposit profit yet": "暂无已批准存款产生的收益",
    "Send payment to the wallet address shown, then upload your transaction receipt.": "请向显示的钱包地址付款，然后上传交易收据。",
    "Select an individual plan marked": "选择标记为以下状态的单个计划：",
    "Requests remain pending until an administrator reviews them.": "请求将在管理员审核前保持待处理状态。",
  },
  ja: {
    "Ready for allocation or withdrawal": "運用または出金に利用可能",
    "Profit posts every 24 hours from approval": "承認後、24時間ごとに利益が計上されます",
    "No approved deposit profit yet": "承認済み入金の利益はまだありません",
    "Send payment to the wallet address shown, then upload your transaction receipt.": "表示されたウォレットアドレスに送金し、取引の領収書をアップロードしてください。",
    "Select an individual plan marked": "次のステータスが表示された個別プランを選択してください：",
    "Requests remain pending until an administrator reviews them.": "管理者が確認するまで申請は保留されます。",
  },
  ko: {
    "Ready for allocation or withdrawal": "운용 또는 출금 가능",
    "Profit posts every 24 hours from approval": "승인 후 24시간마다 수익이 반영됩니다",
    "No approved deposit profit yet": "승인된 입금 수익이 아직 없습니다",
    "Send payment to the wallet address shown, then upload your transaction receipt.": "표시된 지갑 주소로 결제한 다음 거래 영수증을 업로드하세요.",
    "Select an individual plan marked": "다음 상태가 표시된 개별 플랜을 선택하세요:",
    "Requests remain pending until an administrator reviews them.": "관리자가 검토할 때까지 요청은 대기 상태입니다.",
  },
  vi: {
    "Ready for allocation or withdrawal": "Sẵn sàng phân bổ hoặc rút",
    "Profit posts every 24 hours from approval": "Lợi nhuận được ghi nhận mỗi 24 giờ kể từ khi phê duyệt",
    "No approved deposit profit yet": "Chưa có lợi nhuận từ khoản nạp được duyệt",
    "Send payment to the wallet address shown, then upload your transaction receipt.": "Gửi thanh toán đến địa chỉ ví được hiển thị, sau đó tải lên biên nhận giao dịch.",
    "Select an individual plan marked": "Chọn một gói riêng lẻ có trạng thái",
    "Requests remain pending until an administrator reviews them.": "Yêu cầu sẽ chờ cho đến khi quản trị viên xem xét.",
  },
  th: {
    "Ready for allocation or withdrawal": "พร้อมจัดสรรหรือถอน",
    "Profit posts every 24 hours from approval": "ระบบบันทึกกำไรทุก 24 ชั่วโมงหลังอนุมัติ",
    "No approved deposit profit yet": "ยังไม่มีกำไรจากเงินฝากที่อนุมัติ",
    "Send payment to the wallet address shown, then upload your transaction receipt.": "ส่งเงินไปยังที่อยู่กระเป๋าที่แสดง แล้วอัปโหลดใบเสร็จธุรกรรม",
    "Select an individual plan marked": "เลือกแผนรายการเดียวที่มีสถานะ",
    "Requests remain pending until an administrator reviews them.": "คำขอจะรอจนกว่าผู้ดูแลระบบจะตรวจสอบ",
  },
  id: {
    "Ready for allocation or withdrawal": "Siap dialokasikan atau ditarik",
    "Profit posts every 24 hours from approval": "Keuntungan dicatat setiap 24 jam sejak persetujuan",
    "No approved deposit profit yet": "Belum ada keuntungan dari deposit yang disetujui",
    "Send payment to the wallet address shown, then upload your transaction receipt.": "Kirim pembayaran ke alamat dompet yang ditampilkan, lalu unggah bukti transaksi.",
    "Select an individual plan marked": "Pilih satu paket yang ditandai",
    "Requests remain pending until an administrator reviews them.": "Permintaan menunggu hingga ditinjau administrator.",
  },
  ms: {
    "Ready for allocation or withdrawal": "Sedia untuk diperuntukkan atau dikeluarkan",
    "Profit posts every 24 hours from approval": "Keuntungan direkodkan setiap 24 jam selepas kelulusan",
    "No approved deposit profit yet": "Belum ada keuntungan daripada deposit yang diluluskan",
    "Send payment to the wallet address shown, then upload your transaction receipt.": "Hantar bayaran ke alamat dompet yang dipaparkan, kemudian muat naik resit transaksi.",
    "Select an individual plan marked": "Pilih pelan individu yang ditandakan",
    "Requests remain pending until an administrator reviews them.": "Permintaan kekal menunggu sehingga disemak oleh pentadbir.",
  },
  tl: {
    "Ready for allocation or withdrawal": "Handa para ilaan o i-withdraw",
    "Profit posts every 24 hours from approval": "Itinatala ang kita kada 24 oras mula sa pag-apruba",
    "No approved deposit profit yet": "Wala pang kita mula sa mga aprubadong deposito",
    "Send payment to the wallet address shown, then upload your transaction receipt.": "Ipadala ang bayad sa ipinakitang wallet address, pagkatapos ay i-upload ang resibo ng transaksyon.",
    "Select an individual plan marked": "Pumili ng indibidwal na planong may markang",
    "Requests remain pending until an administrator reviews them.": "Mananatiling nakabinbin ang mga kahilingan hanggang masuri ng admin.",
  },
  ro: {
    "Ready for allocation or withdrawal": "Disponibil pentru alocare sau retragere",
    "Profit posts every 24 hours from approval": "Profitul se înregistrează la fiecare 24 de ore de la aprobare",
    "No approved deposit profit yet": "Nu există încă profit din depozite aprobate",
    "Send payment to the wallet address shown, then upload your transaction receipt.": "Trimite plata la adresa portofelului afișată, apoi încarcă chitanța tranzacției.",
    "Select an individual plan marked": "Selectează un plan individual marcat",
    "Requests remain pending until an administrator reviews them.": "Cererile rămân în așteptare până la verificarea de către administrator.",
  },
  el: {
    "Ready for allocation or withdrawal": "Διαθέσιμο για κατανομή ή ανάληψη",
    "Profit posts every 24 hours from approval": "Το κέρδος καταχωρίζεται κάθε 24 ώρες από την έγκριση",
    "No approved deposit profit yet": "Δεν υπάρχει ακόμη κέρδος από εγκεκριμένες καταθέσεις",
    "Send payment to the wallet address shown, then upload your transaction receipt.": "Στείλτε την πληρωμή στη διεύθυνση πορτοφολιού που εμφανίζεται και ανεβάστε την απόδειξη συναλλαγής.",
    "Select an individual plan marked": "Επιλέξτε ένα μεμονωμένο πρόγραμμα με την ένδειξη",
    "Requests remain pending until an administrator reviews them.": "Τα αιτήματα παραμένουν σε εκκρεμότητα μέχρι να τα εξετάσει διαχειριστής.",
  },
  cs: {
    "Ready for allocation or withdrawal": "Připraveno k alokaci nebo výběru",
    "Profit posts every 24 hours from approval": "Zisk se připisuje každých 24 hodin od schválení",
    "No approved deposit profit yet": "Zatím žádný zisk ze schválených vkladů",
    "Send payment to the wallet address shown, then upload your transaction receipt.": "Odešlete platbu na zobrazenou adresu peněženky a poté nahrajte potvrzení transakce.",
    "Select an individual plan marked": "Vyberte samostatný plán označený jako",
    "Requests remain pending until an administrator reviews them.": "Požadavky zůstanou čekající, dokud je správce nezkontroluje.",
  },
  sv: {
    "Ready for allocation or withdrawal": "Tillgängligt för allokering eller uttag",
    "Profit posts every 24 hours from approval": "Vinst bokförs var 24:e timme från godkännandet",
    "No approved deposit profit yet": "Ingen vinst från godkända insättningar ännu",
    "Send payment to the wallet address shown, then upload your transaction receipt.": "Skicka betalningen till den visade plånboksadressen och ladda sedan upp transaktionskvittot.",
    "Select an individual plan marked": "Välj en enskild plan markerad",
    "Requests remain pending until an administrator reviews them.": "Förfrågningar väntar tills en administratör har granskat dem.",
  },
  hu: {
    "Ready for allocation or withdrawal": "Felhasználásra vagy kifizetésre kész",
    "Profit posts every 24 hours from approval": "A jóváhagyástól számítva 24 óránként írjuk jóvá a profitot",
    "No approved deposit profit yet": "Még nincs profit a jóváhagyott befizetésekből",
    "Send payment to the wallet address shown, then upload your transaction receipt.": "Küldd el a fizetést a megjelenített tárcacímre, majd töltsd fel a tranzakció bizonylatát.",
    "Select an individual plan marked": "Válassz egy olyan egyedi csomagot, amelynek állapota",
    "Requests remain pending until an administrator reviews them.": "A kérések rendszergazdai ellenőrzésig függőben maradnak.",
  },
  sw: {
    "Ready for allocation or withdrawal": "Tayari kugawiwa au kutolewa",
    "Profit posts every 24 hours from approval": "Faida huwekwa kila baada ya saa 24 tangu kuidhinishwa",
    "No approved deposit profit yet": "Bado hakuna faida kutoka kwa amana zilizoidhinishwa",
    "Send payment to the wallet address shown, then upload your transaction receipt.": "Tuma malipo kwenye anwani ya pochi iliyoonyeshwa, kisha upakie risiti ya muamala.",
    "Select an individual plan marked": "Chagua mpango mmoja ulio na hali ya",
    "Requests remain pending until an administrator reviews them.": "Maombi yatasubiri hadi msimamizi ayakague.",
  },
};
Object.entries(localizedDashboardCopy).forEach(([language, phrases]) => {
  Object.assign(translations[language], phrases);
});

const localizedDashboardStates = {
  es: { "No active plan": "Sin plan activo", "No active lock": "Sin bloqueo activo", "No approved plans yet.": "Aún no hay planes aprobados." },
  fr: { "No active plan": "Aucun plan actif", "No active lock": "Aucun blocage actif", "No approved plans yet.": "Aucun plan approuvé pour le moment." },
  de: { "No active plan": "Kein aktiver Plan", "No active lock": "Keine aktive Sperre", "No approved plans yet.": "Noch keine Pläne genehmigt." },
  pt: { "No active plan": "Nenhum plano ativo", "No active lock": "Nenhum bloqueio ativo", "No approved plans yet.": "Ainda não há planos aprovados." },
  it: { "No active plan": "Nessun piano attivo", "No active lock": "Nessun blocco attivo", "No approved plans yet.": "Nessun piano approvato per ora." },
  nl: { "No active plan": "Geen actief plan", "No active lock": "Geen actieve blokkering", "No approved plans yet.": "Nog geen goedgekeurde plannen." },
  pl: { "No active plan": "Brak aktywnego planu", "No active lock": "Brak aktywnej blokady", "No approved plans yet.": "Nie ma jeszcze zatwierdzonych planów." },
  uk: { "No active plan": "Немає активного плану", "No active lock": "Немає активного блокування", "No approved plans yet.": "Схвалених планів поки немає." },
  ru: { "No active plan": "Нет активного плана", "No active lock": "Нет активной блокировки", "No approved plans yet.": "Одобренных планов пока нет." },
  tr: { "No active plan": "Aktif plan yok", "No active lock": "Aktif kilit yok", "No approved plans yet.": "Henüz onaylanmış plan yok." },
  ar: { "No active plan": "لا توجد خطة نشطة", "No active lock": "لا يوجد قفل نشط", "No approved plans yet.": "لا توجد خطط معتمدة بعد." },
  hi: { "No active plan": "कोई सक्रिय योजना नहीं", "No active lock": "कोई सक्रिय लॉक नहीं", "No approved plans yet.": "अभी तक कोई स्वीकृत योजना नहीं है।" },
  bn: { "No active plan": "কোনো সক্রিয় পরিকল্পনা নেই", "No active lock": "কোনো সক্রিয় লক নেই", "No approved plans yet.": "এখনও কোনো অনুমোদিত পরিকল্পনা নেই।" },
  ur: { "No active plan": "کوئی فعال منصوبہ نہیں", "No active lock": "کوئی فعال لاک نہیں", "No approved plans yet.": "ابھی کوئی منظور شدہ منصوبہ نہیں۔" },
  zh: { "No active plan": "暂无有效计划", "No active lock": "暂无锁定", "No approved plans yet.": "尚无已批准的计划。" },
  ja: { "No active plan": "有効なプランはありません", "No active lock": "ロックはありません", "No approved plans yet.": "承認済みのプランはまだありません。" },
  ko: { "No active plan": "활성 플랜이 없습니다", "No active lock": "활성 잠금이 없습니다", "No approved plans yet.": "승인된 플랜이 아직 없습니다." },
  vi: { "No active plan": "Chưa có gói đang hoạt động", "No active lock": "Không có khóa đang hoạt động", "No approved plans yet.": "Chưa có gói nào được duyệt." },
  th: { "No active plan": "ไม่มีแผนที่ใช้งานอยู่", "No active lock": "ไม่มีการล็อกที่ใช้งานอยู่", "No approved plans yet.": "ยังไม่มีแผนที่อนุมัติ" },
  id: { "No active plan": "Tidak ada paket aktif", "No active lock": "Tidak ada penguncian aktif", "No approved plans yet.": "Belum ada paket yang disetujui." },
  ms: { "No active plan": "Tiada pelan aktif", "No active lock": "Tiada sekatan aktif", "No approved plans yet.": "Belum ada pelan yang diluluskan." },
  tl: { "No active plan": "Walang aktibong plano", "No active lock": "Walang aktibong lock", "No approved plans yet.": "Wala pang aprubadong plano." },
  ro: { "No active plan": "Nu există niciun plan activ", "No active lock": "Nu există nicio blocare activă", "No approved plans yet.": "Nu există încă planuri aprobate." },
  el: { "No active plan": "Δεν υπάρχει ενεργό πρόγραμμα", "No active lock": "Δεν υπάρχει ενεργό κλείδωμα", "No approved plans yet.": "Δεν υπάρχουν ακόμη εγκεκριμένα προγράμματα." },
  cs: { "No active plan": "Žádný aktivní plán", "No active lock": "Žádné aktivní uzamčení", "No approved plans yet.": "Zatím nejsou schválené žádné plány." },
  sv: { "No active plan": "Ingen aktiv plan", "No active lock": "Ingen aktiv låsning", "No approved plans yet.": "Inga godkända planer ännu." },
  hu: { "No active plan": "Nincs aktív csomag", "No active lock": "Nincs aktív zárolás", "No approved plans yet.": "Még nincs jóváhagyott csomag." },
  sw: { "No active plan": "Hakuna mpango unaotumika", "No active lock": "Hakuna kufungwa kunakotumika", "No approved plans yet.": "Bado hakuna mipango iliyoidhinishwa." },
};
Object.entries(localizedDashboardStates).forEach(([language, phrases]) => {
  Object.assign(translations[language], phrases);
});

const localizedCalculatorPhrases = {
  es: {
    "Investment Amount (USD $)": "Importe de inversión (USD $)",
    "Select Plan Tier": "Selecciona el nivel del plan",
    "Enter any amount from $100 upwards to preview estimated returns.": "Introduce cualquier importe desde $100 para ver los rendimientos estimados.",
    "Minimum deposit is $100.": "El depósito mínimo es de $100.",
    "Minimum investment is $100. Calculating from $100.": "La inversión mínima es de $100. El cálculo usa $100.",
  },
  fr: {
    "Investment Amount (USD $)": "Montant de l’investissement (USD $)",
    "Select Plan Tier": "Choisir le niveau du plan",
    "Enter any amount from $100 upwards to preview estimated returns.": "Saisissez un montant à partir de 100 $ pour estimer les rendements.",
    "Minimum deposit is $100.": "Le dépôt minimum est de 100 $.",
    "Minimum investment is $100. Calculating from $100.": "L’investissement minimum est de 100 $. Le calcul utilise 100 $.",
  },
  de: {
    "Investment Amount (USD $)": "Anlagebetrag (USD $)",
    "Select Plan Tier": "Planstufe auswählen",
    "Enter any amount from $100 upwards to preview estimated returns.": "Gib einen Betrag ab 100 $ ein, um die geschätzten Erträge anzuzeigen.",
    "Minimum deposit is $100.": "Die Mindesteinzahlung beträgt 100 $.",
    "Minimum investment is $100. Calculating from $100.": "Die Mindestanlage beträgt 100 $. Die Berechnung verwendet 100 $.",
  },
  pt: {
    "Investment Amount (USD $)": "Valor do investimento (USD $)",
    "Select Plan Tier": "Selecione o nível do plano",
    "Enter any amount from $100 upwards to preview estimated returns.": "Insira um valor a partir de $100 para estimar os rendimentos.",
    "Minimum deposit is $100.": "O depósito mínimo é de $100.",
    "Minimum investment is $100. Calculating from $100.": "O investimento mínimo é de $100. O cálculo usa $100.",
  },
  it: {
    "Investment Amount (USD $)": "Importo dell’investimento (USD $)",
    "Select Plan Tier": "Seleziona il livello del piano",
    "Enter any amount from $100 upwards to preview estimated returns.": "Inserisci un importo da $100 in su per visualizzare i rendimenti stimati.",
    "Minimum deposit is $100.": "Il deposito minimo è di $100.",
    "Minimum investment is $100. Calculating from $100.": "L’investimento minimo è di $100. Il calcolo usa $100.",
  },
  nl: {
    "Investment Amount (USD $)": "Beleggingsbedrag (USD $)",
    "Select Plan Tier": "Selecteer planniveau",
    "Enter any amount from $100 upwards to preview estimated returns.": "Voer een bedrag vanaf $100 in om het geschatte rendement te bekijken.",
    "Minimum deposit is $100.": "De minimale storting is $100.",
    "Minimum investment is $100. Calculating from $100.": "De minimale inleg is $100. De berekening gebruikt $100.",
  },
  pl: {
    "Investment Amount (USD $)": "Kwota inwestycji (USD $)",
    "Select Plan Tier": "Wybierz poziom planu",
    "Enter any amount from $100 upwards to preview estimated returns.": "Wpisz kwotę od 100 $, aby zobaczyć szacowane zyski.",
    "Minimum deposit is $100.": "Minimalna wpłata wynosi 100 $.",
    "Minimum investment is $100. Calculating from $100.": "Minimalna inwestycja wynosi 100 $. Obliczenia uwzględniają 100 $.",
  },
  uk: {
    "Investment Amount (USD $)": "Сума інвестиції (USD $)",
    "Select Plan Tier": "Виберіть рівень плану",
    "Enter any amount from $100 upwards to preview estimated returns.": "Введіть суму від $100, щоб переглянути орієнтовний дохід.",
    "Minimum deposit is $100.": "Мінімальний депозит — $100.",
    "Minimum investment is $100. Calculating from $100.": "Мінімальна інвестиція — $100. Розрахунок виконується від $100.",
  },
  ru: {
    "Investment Amount (USD $)": "Сумма инвестиции (USD $)",
    "Select Plan Tier": "Выберите уровень плана",
    "Enter any amount from $100 upwards to preview estimated returns.": "Введите сумму от $100, чтобы увидеть расчётный доход.",
    "Minimum deposit is $100.": "Минимальное пополнение — $100.",
    "Minimum investment is $100. Calculating from $100.": "Минимальная инвестиция — $100. Расчёт выполняется от $100.",
  },
  tr: {
    "Investment Amount (USD $)": "Yatırım Tutarı (USD $)",
    "Select Plan Tier": "Plan Seviyesini Seçin",
    "Enter any amount from $100 upwards to preview estimated returns.": "Tahmini getirileri görmek için $100 veya üzeri bir tutar girin.",
    "Minimum deposit is $100.": "Minimum yatırım $100'dır.",
    "Minimum investment is $100. Calculating from $100.": "Minimum yatırım $100'dır. Hesaplama $100 üzerinden yapılır.",
  },
  ar: {
    "Investment Amount (USD $)": "مبلغ الاستثمار (USD $)",
    "Select Plan Tier": "اختر فئة الخطة",
    "Enter any amount from $100 upwards to preview estimated returns.": "أدخل مبلغًا يبدأ من $100 لمعاينة العوائد التقديرية.",
    "Minimum deposit is $100.": "الحد الأدنى للإيداع هو $100.",
    "Minimum investment is $100. Calculating from $100.": "الحد الأدنى للاستثمار هو $100. يُجرى الحساب على أساس $100.",
  },
  hi: {
    "Investment Amount (USD $)": "निवेश राशि (USD $)",
    "Select Plan Tier": "योजना स्तर चुनें",
    "Enter any amount from $100 upwards to preview estimated returns.": "अनुमानित रिटर्न देखने के लिए $100 या उससे अधिक राशि दर्ज करें।",
    "Minimum deposit is $100.": "न्यूनतम जमा $100 है।",
    "Minimum investment is $100. Calculating from $100.": "न्यूनतम निवेश $100 है। गणना $100 से की जा रही है।",
  },
  bn: {
    "Investment Amount (USD $)": "বিনিয়োগের পরিমাণ (USD $)",
    "Select Plan Tier": "পরিকল্পনার স্তর নির্বাচন করুন",
    "Enter any amount from $100 upwards to preview estimated returns.": "আনুমানিক রিটার্ন দেখতে $100 বা তার বেশি পরিমাণ লিখুন।",
    "Minimum deposit is $100.": "সর্বনিম্ন জমা $100।",
    "Minimum investment is $100. Calculating from $100.": "সর্বনিম্ন বিনিয়োগ $100। $100 থেকে হিসাব করা হচ্ছে।",
  },
  ur: {
    "Investment Amount (USD $)": "سرمایہ کاری کی رقم (USD $)",
    "Select Plan Tier": "منصوبے کا درجہ منتخب کریں",
    "Enter any amount from $100 upwards to preview estimated returns.": "متوقع منافع دیکھنے کے لیے $100 یا اس سے زیادہ رقم درج کریں۔",
    "Minimum deposit is $100.": "کم از کم جمع رقم $100 ہے۔",
    "Minimum investment is $100. Calculating from $100.": "کم از کم سرمایہ کاری $100 ہے۔ حساب $100 سے کیا جا رہا ہے۔",
  },
  zh: {
    "Investment Amount (USD $)": "投资金额 (USD $)",
    "Select Plan Tier": "选择计划等级",
    "Enter any amount from $100 upwards to preview estimated returns.": "输入 $100 或以上金额以预览预计收益。",
    "Minimum deposit is $100.": "最低存款金额为 $100。",
    "Minimum investment is $100. Calculating from $100.": "最低投资金额为 $100。按 $100 进行计算。",
  },
  ja: {
    "Investment Amount (USD $)": "投資額 (USD $)",
    "Select Plan Tier": "プランの種類を選択",
    "Enter any amount from $100 upwards to preview estimated returns.": "$100以上の金額を入力して推定リターンを確認してください。",
    "Minimum deposit is $100.": "最低入金額は $100 です。",
    "Minimum investment is $100. Calculating from $100.": "最低投資額は $100 です。$100を基準に計算します。",
  },
  ko: {
    "Investment Amount (USD $)": "투자 금액 (USD $)",
    "Select Plan Tier": "플랜 등급 선택",
    "Enter any amount from $100 upwards to preview estimated returns.": "예상 수익을 보려면 $100 이상의 금액을 입력하세요.",
    "Minimum deposit is $100.": "최소 입금액은 $100입니다.",
    "Minimum investment is $100. Calculating from $100.": "최소 투자액은 $100입니다. $100을 기준으로 계산합니다.",
  },
  vi: {
    "Investment Amount (USD $)": "Số tiền đầu tư (USD $)",
    "Select Plan Tier": "Chọn cấp gói",
    "Enter any amount from $100 upwards to preview estimated returns.": "Nhập số tiền từ $100 trở lên để xem lợi nhuận ước tính.",
    "Minimum deposit is $100.": "Khoản nạp tối thiểu là $100.",
    "Minimum investment is $100. Calculating from $100.": "Khoản đầu tư tối thiểu là $100. Đang tính từ $100.",
  },
  th: {
    "Investment Amount (USD $)": "จำนวนเงินลงทุน (USD $)",
    "Select Plan Tier": "เลือกระดับแผน",
    "Enter any amount from $100 upwards to preview estimated returns.": "กรอกจำนวนเงินตั้งแต่ $100 ขึ้นไปเพื่อดูผลตอบแทนโดยประมาณ",
    "Minimum deposit is $100.": "เงินฝากขั้นต่ำคือ $100",
    "Minimum investment is $100. Calculating from $100.": "เงินลงทุนขั้นต่ำคือ $100 คำนวณจาก $100",
  },
  id: {
    "Investment Amount (USD $)": "Jumlah Investasi (USD $)",
    "Select Plan Tier": "Pilih Tingkat Paket",
    "Enter any amount from $100 upwards to preview estimated returns.": "Masukkan jumlah mulai dari $100 untuk melihat estimasi imbal hasil.",
    "Minimum deposit is $100.": "Deposit minimum adalah $100.",
    "Minimum investment is $100. Calculating from $100.": "Investasi minimum adalah $100. Perhitungan dimulai dari $100.",
  },
  ms: {
    "Investment Amount (USD $)": "Jumlah Pelaburan (USD $)",
    "Select Plan Tier": "Pilih Tahap Pelan",
    "Enter any amount from $100 upwards to preview estimated returns.": "Masukkan jumlah sekurang-kurangnya $100 untuk melihat anggaran pulangan.",
    "Minimum deposit is $100.": "Deposit minimum ialah $100.",
    "Minimum investment is $100. Calculating from $100.": "Pelaburan minimum ialah $100. Pengiraan menggunakan $100.",
  },
  tl: {
    "Investment Amount (USD $)": "Halaga ng Pamumuhunan (USD $)",
    "Select Plan Tier": "Pumili ng Antas ng Plano",
    "Enter any amount from $100 upwards to preview estimated returns.": "Maglagay ng halagang $100 pataas upang makita ang tinatayang kita.",
    "Minimum deposit is $100.": "Ang minimum na deposito ay $100.",
    "Minimum investment is $100. Calculating from $100.": "Ang minimum na pamumuhunan ay $100. Kinakalkula mula sa $100.",
  },
  ro: {
    "Investment Amount (USD $)": "Suma investiției (USD $)",
    "Select Plan Tier": "Selectează nivelul planului",
    "Enter any amount from $100 upwards to preview estimated returns.": "Introdu o sumă de cel puțin $100 pentru a estima randamentul.",
    "Minimum deposit is $100.": "Depozitul minim este de $100.",
    "Minimum investment is $100. Calculating from $100.": "Investiția minimă este de $100. Calculul pornește de la $100.",
  },
  el: {
    "Investment Amount (USD $)": "Ποσό επένδυσης (USD $)",
    "Select Plan Tier": "Επιλέξτε επίπεδο προγράμματος",
    "Enter any amount from $100 upwards to preview estimated returns.": "Εισαγάγετε ποσό από $100 για να δείτε τις εκτιμώμενες αποδόσεις.",
    "Minimum deposit is $100.": "Η ελάχιστη κατάθεση είναι $100.",
    "Minimum investment is $100. Calculating from $100.": "Η ελάχιστη επένδυση είναι $100. Ο υπολογισμός γίνεται με βάση τα $100.",
  },
  cs: {
    "Investment Amount (USD $)": "Výše investice (USD $)",
    "Select Plan Tier": "Vyberte úroveň plánu",
    "Enter any amount from $100 upwards to preview estimated returns.": "Zadejte částku od 100 $ a zobrazte odhadovaný výnos.",
    "Minimum deposit is $100.": "Minimální vklad je 100 $.",
    "Minimum investment is $100. Calculating from $100.": "Minimální investice je 100 $. Výpočet vychází ze 100 $.",
  },
  sv: {
    "Investment Amount (USD $)": "Investeringsbelopp (USD $)",
    "Select Plan Tier": "Välj plannivå",
    "Enter any amount from $100 upwards to preview estimated returns.": "Ange ett belopp från $100 för att se uppskattad avkastning.",
    "Minimum deposit is $100.": "Minsta insättning är $100.",
    "Minimum investment is $100. Calculating from $100.": "Minsta investering är $100. Beräkningen utgår från $100.",
  },
  hu: {
    "Investment Amount (USD $)": "Befektetési összeg (USD $)",
    "Select Plan Tier": "Válassz csomagszintet",
    "Enter any amount from $100 upwards to preview estimated returns.": "A becsült hozam megtekintéséhez adj meg legalább $100 összeget.",
    "Minimum deposit is $100.": "A minimális befizetés $100.",
    "Minimum investment is $100. Calculating from $100.": "A minimális befektetés $100. A számítás $100 összegtől indul.",
  },
  sw: {
    "Investment Amount (USD $)": "Kiasi cha Uwekezaji (USD $)",
    "Select Plan Tier": "Chagua Kiwango cha Mpango",
    "Enter any amount from $100 upwards to preview estimated returns.": "Weka kiasi cha kuanzia $100 ili kuona makadirio ya faida.",
    "Minimum deposit is $100.": "Amana ya chini kabisa ni $100.",
    "Minimum investment is $100. Calculating from $100.": "Uwekezaji wa chini kabisa ni $100. Hesabu inaanzia $100.",
  },
};
Object.entries(localizedCalculatorPhrases).forEach(([language, phrases]) => {
  Object.assign(translations[language], phrases);
});

// Fill the remaining login, notification, deposit, withdrawal, and live-chat copy for every offered locale.
const localizedRemainingUi = {
  es: {
    "New to Veltrix Capital?": "¿Eres nuevo en Veltrix Capital?",
    "Create an Account": "Crear una cuenta",
    "Support replied": "Soporte respondió",
    "A support agent replied to your live chat.": "Un agente de soporte respondió a tu chat en vivo.",
    "Send a message to the Veltrix support team.": "Envía un mensaje al equipo de soporte de Veltrix.",
    "Connected · Replies refresh automatically every few seconds.": "Conectado · Las respuestas se actualizan automáticamente cada pocos segundos.",
    "Deposit Amount (USD $, Min $100)": "Importe del depósito (USD $, mín. $100)",
    "Transaction Hash / Reference ID": "Hash de transacción / ID de referencia",
    "Upload Transaction Receipt (Image)": "Subir comprobante de transacción (imagen)",
    "Unlocked Plan": "Plan desbloqueado",
    "No unlocked plans with available profit": "No hay planes desbloqueados con ganancias disponibles",
    "Enter unlocked plan profit": "Introduce las ganancias del plan desbloqueado",
    "Destination Wallet Address": "Dirección de la cartera de destino",
    "Enter your USDT / BTC / ETH wallet address": "Introduce la dirección de tu cartera USDT / BTC / ETH",
    "Submit for Admin Approval": "Enviar para aprobación del administrador",
  },
  fr: {
    "New to Veltrix Capital?": "Nouveau chez Veltrix Capital ?",
    "Create an Account": "Créer un compte",
    "Support replied": "L’assistance a répondu",
    "A support agent replied to your live chat.": "Un agent d’assistance a répondu à votre chat en direct.",
    "Send a message to the Veltrix support team.": "Envoyez un message à l’équipe d’assistance Veltrix.",
    "Connected · Replies refresh automatically every few seconds.": "Connecté · Les réponses s’actualisent automatiquement toutes les quelques secondes.",
    "Deposit Amount (USD $, Min $100)": "Montant du dépôt (USD $, min. $100)",
    "Transaction Hash / Reference ID": "Hash de transaction / ID de référence",
    "Upload Transaction Receipt (Image)": "Importer le reçu de transaction (image)",
    "Unlocked Plan": "Plan débloqué",
    "No unlocked plans with available profit": "Aucun plan débloqué avec des bénéfices disponibles",
    "Enter unlocked plan profit": "Saisissez le bénéfice du plan débloqué",
    "Destination Wallet Address": "Adresse du portefeuille de destination",
    "Enter your USDT / BTC / ETH wallet address": "Saisissez votre adresse de portefeuille USDT / BTC / ETH",
    "Submit for Admin Approval": "Soumettre à l’approbation de l’administrateur",
  },
  de: {
    "New to Veltrix Capital?": "Neu bei Veltrix Capital?",
    "Create an Account": "Konto erstellen",
    "Support replied": "Der Support hat geantwortet",
    "A support agent replied to your live chat.": "Ein Supportmitarbeiter hat auf deinen Live-Chat geantwortet.",
    "Send a message to the Veltrix support team.": "Sende eine Nachricht an das Veltrix-Supportteam.",
    "Connected · Replies refresh automatically every few seconds.": "Verbunden · Antworten werden alle paar Sekunden automatisch aktualisiert.",
    "Deposit Amount (USD $, Min $100)": "Einzahlungsbetrag (USD $, min. $100)",
    "Transaction Hash / Reference ID": "Transaktions-Hash / Referenz-ID",
    "Upload Transaction Receipt (Image)": "Transaktionsbeleg hochladen (Bild)",
    "Unlocked Plan": "Freigeschalteter Plan",
    "No unlocked plans with available profit": "Keine freigeschalteten Pläne mit verfügbarem Gewinn",
    "Enter unlocked plan profit": "Verfügbaren Plangewinn eingeben",
    "Destination Wallet Address": "Empfänger-Wallet-Adresse",
    "Enter your USDT / BTC / ETH wallet address": "USDT-/BTC-/ETH-Wallet-Adresse eingeben",
    "Submit for Admin Approval": "Zur Admin-Freigabe einreichen",
  },
  pt: {
    "New to Veltrix Capital?": "Novo na Veltrix Capital?",
    "Create an Account": "Criar uma conta",
    "Support replied": "O suporte respondeu",
    "A support agent replied to your live chat.": "Um agente de suporte respondeu ao seu chat ao vivo.",
    "Send a message to the Veltrix support team.": "Envie uma mensagem para a equipa de suporte da Veltrix.",
    "Connected · Replies refresh automatically every few seconds.": "Ligado · As respostas são atualizadas automaticamente a cada poucos segundos.",
    "Deposit Amount (USD $, Min $100)": "Valor do depósito (USD $, mín. $100)",
    "Transaction Hash / Reference ID": "Hash da transação / ID de referência",
    "Upload Transaction Receipt (Image)": "Carregar comprovativo da transação (imagem)",
    "Unlocked Plan": "Plano desbloqueado",
    "No unlocked plans with available profit": "Não há planos desbloqueados com lucro disponível",
    "Enter unlocked plan profit": "Introduza o lucro disponível do plano",
    "Destination Wallet Address": "Endereço da carteira de destino",
    "Enter your USDT / BTC / ETH wallet address": "Introduza o endereço da sua carteira USDT / BTC / ETH",
    "Submit for Admin Approval": "Enviar para aprovação do administrador",
  },
  it: {
    "New to Veltrix Capital?": "Nuovo su Veltrix Capital?",
    "Create an Account": "Crea un account",
    "Support replied": "L’assistenza ha risposto",
    "A support agent replied to your live chat.": "Un operatore dell’assistenza ha risposto alla tua chat dal vivo.",
    "Send a message to the Veltrix support team.": "Invia un messaggio al team di assistenza Veltrix.",
    "Connected · Replies refresh automatically every few seconds.": "Connesso · Le risposte si aggiornano automaticamente ogni pochi secondi.",
    "Deposit Amount (USD $, Min $100)": "Importo del deposito (USD $, min. $100)",
    "Transaction Hash / Reference ID": "Hash della transazione / ID di riferimento",
    "Upload Transaction Receipt (Image)": "Carica la ricevuta della transazione (immagine)",
    "Unlocked Plan": "Piano sbloccato",
    "No unlocked plans with available profit": "Nessun piano sbloccato con profitti disponibili",
    "Enter unlocked plan profit": "Inserisci il profitto disponibile del piano",
    "Destination Wallet Address": "Indirizzo del wallet di destinazione",
    "Enter your USDT / BTC / ETH wallet address": "Inserisci l’indirizzo del tuo wallet USDT / BTC / ETH",
    "Submit for Admin Approval": "Invia per l’approvazione dell’amministratore",
  },
  nl: {
    "New to Veltrix Capital?": "Nieuw bij Veltrix Capital?",
    "Create an Account": "Account aanmaken",
    "Support replied": "Support heeft geantwoord",
    "A support agent replied to your live chat.": "Een supportmedewerker heeft op je livechat gereageerd.",
    "Send a message to the Veltrix support team.": "Stuur een bericht naar het supportteam van Veltrix.",
    "Connected · Replies refresh automatically every few seconds.": "Verbonden · Reacties worden elke paar seconden automatisch vernieuwd.",
    "Deposit Amount (USD $, Min $100)": "Stortingsbedrag (USD $, min. $100)",
    "Transaction Hash / Reference ID": "Transactiehash / referentie-ID",
    "Upload Transaction Receipt (Image)": "Transactiebon uploaden (afbeelding)",
    "Unlocked Plan": "Ontgrendeld plan",
    "No unlocked plans with available profit": "Geen ontgrendelde plannen met beschikbare winst",
    "Enter unlocked plan profit": "Voer de beschikbare planwinst in",
    "Destination Wallet Address": "Walletadres van bestemming",
    "Enter your USDT / BTC / ETH wallet address": "Voer je USDT / BTC / ETH-walletadres in",
    "Submit for Admin Approval": "Indienen voor goedkeuring door de beheerder",
  },
  pl: {
    "New to Veltrix Capital?": "Nowy w Veltrix Capital?",
    "Create an Account": "Utwórz konto",
    "Support replied": "Obsługa odpowiedziała",
    "A support agent replied to your live chat.": "Pracownik obsługi odpowiedział na czacie na żywo.",
    "Send a message to the Veltrix support team.": "Wyślij wiadomość do zespołu pomocy Veltrix.",
    "Connected · Replies refresh automatically every few seconds.": "Połączono · Odpowiedzi odświeżają się automatycznie co kilka sekund.",
    "Deposit Amount (USD $, Min $100)": "Kwota wpłaty (USD $, min. $100)",
    "Transaction Hash / Reference ID": "Hash transakcji / identyfikator referencyjny",
    "Upload Transaction Receipt (Image)": "Prześlij potwierdzenie transakcji (obraz)",
    "Unlocked Plan": "Odblokowany plan",
    "No unlocked plans with available profit": "Brak odblokowanych planów z dostępnym zyskiem",
    "Enter unlocked plan profit": "Wpisz dostępny zysk z planu",
    "Destination Wallet Address": "Adres portfela odbiorcy",
    "Enter your USDT / BTC / ETH wallet address": "Wpisz adres portfela USDT / BTC / ETH",
    "Submit for Admin Approval": "Prześlij do zatwierdzenia przez administratora",
  },
  uk: {
    "New to Veltrix Capital?": "Вперше у Veltrix Capital?",
    "Create an Account": "Створити обліковий запис",
    "Support replied": "Підтримка відповіла",
    "A support agent replied to your live chat.": "Фахівець підтримки відповів у вашому онлайн-чаті.",
    "Send a message to the Veltrix support team.": "Надішліть повідомлення команді підтримки Veltrix.",
    "Connected · Replies refresh automatically every few seconds.": "Підключено · Відповіді автоматично оновлюються кожні кілька секунд.",
    "Deposit Amount (USD $, Min $100)": "Сума депозиту (USD $, мін. $100)",
    "Transaction Hash / Reference ID": "Хеш транзакції / ідентифікатор посилання",
    "Upload Transaction Receipt (Image)": "Завантажити квитанцію транзакції (зображення)",
    "Unlocked Plan": "Розблокований план",
    "No unlocked plans with available profit": "Немає розблокованих планів із доступним прибутком",
    "Enter unlocked plan profit": "Введіть доступний прибуток плану",
    "Destination Wallet Address": "Адреса гаманця отримувача",
    "Enter your USDT / BTC / ETH wallet address": "Введіть адресу гаманця USDT / BTC / ETH",
    "Submit for Admin Approval": "Надіслати на затвердження адміністратору",
  },
  ru: {
    "New to Veltrix Capital?": "Впервые в Veltrix Capital?",
    "Create an Account": "Создать аккаунт",
    "Support replied": "Поддержка ответила",
    "A support agent replied to your live chat.": "Специалист поддержки ответил в вашем чате.",
    "Send a message to the Veltrix support team.": "Отправьте сообщение в службу поддержки Veltrix.",
    "Connected · Replies refresh automatically every few seconds.": "Подключено · Ответы обновляются автоматически каждые несколько секунд.",
    "Deposit Amount (USD $, Min $100)": "Сумма депозита (USD $, мин. $100)",
    "Transaction Hash / Reference ID": "Хеш транзакции / идентификатор ссылки",
    "Upload Transaction Receipt (Image)": "Загрузить квитанцию о транзакции (изображение)",
    "Unlocked Plan": "Разблокированный план",
    "No unlocked plans with available profit": "Нет разблокированных планов с доступной прибылью",
    "Enter unlocked plan profit": "Введите доступную прибыль по плану",
    "Destination Wallet Address": "Адрес кошелька получателя",
    "Enter your USDT / BTC / ETH wallet address": "Введите адрес кошелька USDT / BTC / ETH",
    "Submit for Admin Approval": "Отправить на одобрение администратора",
  },
  tr: {
    "New to Veltrix Capital?": "Veltrix Capital’da yeni misiniz?",
    "Create an Account": "Hesap oluştur",
    "Support replied": "Destek yanıt verdi",
    "A support agent replied to your live chat.": "Bir destek temsilcisi canlı sohbetinize yanıt verdi.",
    "Send a message to the Veltrix support team.": "Veltrix destek ekibine mesaj gönderin.",
    "Connected · Replies refresh automatically every few seconds.": "Bağlandı · Yanıtlar birkaç saniyede bir otomatik yenilenir.",
    "Deposit Amount (USD $, Min $100)": "Yatırım tutarı (USD $, min. $100)",
    "Transaction Hash / Reference ID": "İşlem karması / Referans Kimliği",
    "Upload Transaction Receipt (Image)": "İşlem makbuzunu yükle (görsel)",
    "Unlocked Plan": "Kilidi açılmış plan",
    "No unlocked plans with available profit": "Kullanılabilir kârı olan kilidi açılmış plan yok",
    "Enter unlocked plan profit": "Planın kullanılabilir kârını girin",
    "Destination Wallet Address": "Hedef cüzdan adresi",
    "Enter your USDT / BTC / ETH wallet address": "USDT / BTC / ETH cüzdan adresinizi girin",
    "Submit for Admin Approval": "Yönetici onayına gönder",
  },
  ar: {
    "New to Veltrix Capital?": "هل أنت جديد في Veltrix Capital؟",
    "Create an Account": "إنشاء حساب",
    "Support replied": "ردّ فريق الدعم",
    "A support agent replied to your live chat.": "ردّ أحد موظفي الدعم على محادثتك المباشرة.",
    "Send a message to the Veltrix support team.": "أرسل رسالة إلى فريق دعم Veltrix.",
    "Connected · Replies refresh automatically every few seconds.": "متصل · تُحدَّث الردود تلقائيًا كل بضع ثوانٍ.",
    "Deposit Amount (USD $, Min $100)": "مبلغ الإيداع (USD $، الحد الأدنى $100)",
    "Transaction Hash / Reference ID": "هاش المعاملة / الرقم المرجعي",
    "Upload Transaction Receipt (Image)": "تحميل إيصال المعاملة (صورة)",
    "Unlocked Plan": "الخطة المفتوحة",
    "No unlocked plans with available profit": "لا توجد خطط مفتوحة بأرباح متاحة",
    "Enter unlocked plan profit": "أدخل الربح المتاح للخطة",
    "Destination Wallet Address": "عنوان محفظة المستلم",
    "Enter your USDT / BTC / ETH wallet address": "أدخل عنوان محفظة USDT / BTC / ETH",
    "Submit for Admin Approval": "إرسال للموافقة الإدارية",
  },
  hi: {
    "New to Veltrix Capital?": "Veltrix Capital पर नए हैं?",
    "Create an Account": "खाता बनाएं",
    "Support replied": "सहायता टीम ने जवाब दिया",
    "A support agent replied to your live chat.": "सहायता प्रतिनिधि ने आपकी लाइव चैट का जवाब दिया।",
    "Send a message to the Veltrix support team.": "Veltrix सहायता टीम को संदेश भेजें।",
    "Connected · Replies refresh automatically every few seconds.": "कनेक्ट हो गया · जवाब हर कुछ सेकंड में अपने आप अपडेट होते हैं।",
    "Deposit Amount (USD $, Min $100)": "जमा राशि (USD $, न्यूनतम $100)",
    "Transaction Hash / Reference ID": "लेन-देन हैश / संदर्भ आईडी",
    "Upload Transaction Receipt (Image)": "लेन-देन की रसीद अपलोड करें (छवि)",
    "Unlocked Plan": "अनलॉक की गई योजना",
    "No unlocked plans with available profit": "उपलब्ध लाभ वाली कोई अनलॉक योजना नहीं है",
    "Enter unlocked plan profit": "योजना का उपलब्ध लाभ दर्ज करें",
    "Destination Wallet Address": "प्राप्तकर्ता वॉलेट पता",
    "Enter your USDT / BTC / ETH wallet address": "अपना USDT / BTC / ETH वॉलेट पता दर्ज करें",
    "Submit for Admin Approval": "व्यवस्थापक की मंज़ूरी के लिए भेजें",
  },
  bn: {
    "New to Veltrix Capital?": "Veltrix Capital-এ নতুন?",
    "Create an Account": "অ্যাকাউন্ট তৈরি করুন",
    "Support replied": "সাপোর্ট উত্তর দিয়েছে",
    "A support agent replied to your live chat.": "একজন সাপোর্ট প্রতিনিধি আপনার লাইভ চ্যাটে উত্তর দিয়েছেন।",
    "Send a message to the Veltrix support team.": "Veltrix সাপোর্ট টিমকে একটি বার্তা পাঠান।",
    "Connected · Replies refresh automatically every few seconds.": "সংযুক্ত · প্রতি কয়েক সেকেন্ডে উত্তর স্বয়ংক্রিয়ভাবে আপডেট হয়।",
    "Deposit Amount (USD $, Min $100)": "জমার পরিমাণ (USD $, সর্বনিম্ন $100)",
    "Transaction Hash / Reference ID": "লেনদেনের হ্যাশ / রেফারেন্স আইডি",
    "Upload Transaction Receipt (Image)": "লেনদেনের রসিদ আপলোড করুন (ছবি)",
    "Unlocked Plan": "আনলক করা পরিকল্পনা",
    "No unlocked plans with available profit": "উপলভ্য লাভসহ কোনো আনলক করা পরিকল্পনা নেই",
    "Enter unlocked plan profit": "পরিকল্পনার উপলভ্য লাভ লিখুন",
    "Destination Wallet Address": "প্রাপকের ওয়ালেট ঠিকানা",
    "Enter your USDT / BTC / ETH wallet address": "আপনার USDT / BTC / ETH ওয়ালেট ঠিকানা লিখুন",
    "Submit for Admin Approval": "প্রশাসকের অনুমোদনের জন্য জমা দিন",
  },
  ur: {
    "New to Veltrix Capital?": "Veltrix Capital پر نئے ہیں؟",
    "Create an Account": "اکاؤنٹ بنائیں",
    "Support replied": "سپورٹ نے جواب دیا",
    "A support agent replied to your live chat.": "سپورٹ نمائندے نے آپ کی لائیو چیٹ کا جواب دیا۔",
    "Send a message to the Veltrix support team.": "Veltrix سپورٹ ٹیم کو پیغام بھیجیں۔",
    "Connected · Replies refresh automatically every few seconds.": "منسلک · جوابات ہر چند سیکنڈ میں خودکار طور پر تازہ ہوتے ہیں۔",
    "Deposit Amount (USD $, Min $100)": "جمع رقم (USD $، کم از کم $100)",
    "Transaction Hash / Reference ID": "ٹرانزیکشن ہیش / حوالہ آئی ڈی",
    "Upload Transaction Receipt (Image)": "ٹرانزیکشن رسید اپ لوڈ کریں (تصویر)",
    "Unlocked Plan": "غیر مقفل منصوبہ",
    "No unlocked plans with available profit": "دستیاب منافع کے ساتھ کوئی غیر مقفل منصوبہ نہیں",
    "Enter unlocked plan profit": "منصوبے کا دستیاب منافع درج کریں",
    "Destination Wallet Address": "وصول کنندہ کے والیٹ کا پتہ",
    "Enter your USDT / BTC / ETH wallet address": "اپنے USDT / BTC / ETH والیٹ کا پتہ درج کریں",
    "Submit for Admin Approval": "ایڈمن کی منظوری کے لیے جمع کریں",
  },
  zh: {
    "New to Veltrix Capital?": "刚加入 Veltrix Capital？",
    "Create an Account": "创建账户",
    "Support replied": "客服已回复",
    "A support agent replied to your live chat.": "客服人员已回复您的在线聊天。",
    "Send a message to the Veltrix support team.": "向 Veltrix 支持团队发送消息。",
    "Connected · Replies refresh automatically every few seconds.": "已连接 · 回复每隔几秒自动刷新。",
    "Deposit Amount (USD $, Min $100)": "存款金额 (USD $，最低 $100)",
    "Transaction Hash / Reference ID": "交易哈希 / 参考编号",
    "Upload Transaction Receipt (Image)": "上传交易凭证（图片）",
    "Unlocked Plan": "已解锁计划",
    "No unlocked plans with available profit": "没有可用利润的已解锁计划",
    "Enter unlocked plan profit": "输入计划可用利润",
    "Destination Wallet Address": "收款钱包地址",
    "Enter your USDT / BTC / ETH wallet address": "输入您的 USDT / BTC / ETH 钱包地址",
    "Submit for Admin Approval": "提交管理员审批",
  },
  ja: {
    "New to Veltrix Capital?": "Veltrix Capital を初めてご利用ですか？",
    "Create an Account": "アカウントを作成",
    "Support replied": "サポートから返信がありました",
    "A support agent replied to your live chat.": "サポート担当者がライブチャットに返信しました。",
    "Send a message to the Veltrix support team.": "Veltrix サポートチームにメッセージを送信してください。",
    "Connected · Replies refresh automatically every few seconds.": "接続済み · 返信は数秒ごとに自動更新されます。",
    "Deposit Amount (USD $, Min $100)": "入金額 (USD $、最低 $100)",
    "Transaction Hash / Reference ID": "トランザクションハッシュ / 参照 ID",
    "Upload Transaction Receipt (Image)": "取引明細をアップロード（画像）",
    "Unlocked Plan": "ロック解除済みプラン",
    "No unlocked plans with available profit": "利用可能な利益があるロック解除済みプランはありません",
    "Enter unlocked plan profit": "プランの利用可能な利益を入力",
    "Destination Wallet Address": "送金先ウォレットアドレス",
    "Enter your USDT / BTC / ETH wallet address": "USDT / BTC / ETH のウォレットアドレスを入力",
    "Submit for Admin Approval": "管理者の承認に申請",
  },
  ko: {
    "New to Veltrix Capital?": "Veltrix Capital이 처음이신가요?",
    "Create an Account": "계정 만들기",
    "Support replied": "지원팀이 답변했습니다",
    "A support agent replied to your live chat.": "지원 담당자가 실시간 채팅에 답변했습니다.",
    "Send a message to the Veltrix support team.": "Veltrix 지원팀에 메시지를 보내세요.",
    "Connected · Replies refresh automatically every few seconds.": "연결됨 · 답변은 몇 초마다 자동으로 새로 고침됩니다.",
    "Deposit Amount (USD $, Min $100)": "입금액 (USD $, 최소 $100)",
    "Transaction Hash / Reference ID": "트랜잭션 해시 / 참조 ID",
    "Upload Transaction Receipt (Image)": "거래 영수증 업로드 (이미지)",
    "Unlocked Plan": "잠금 해제된 플랜",
    "No unlocked plans with available profit": "사용 가능한 수익이 있는 잠금 해제 플랜이 없습니다",
    "Enter unlocked plan profit": "플랜의 사용 가능한 수익 입력",
    "Destination Wallet Address": "받는 지갑 주소",
    "Enter your USDT / BTC / ETH wallet address": "USDT / BTC / ETH 지갑 주소를 입력하세요",
    "Submit for Admin Approval": "관리자 승인 요청",
  },
  vi: {
    "New to Veltrix Capital?": "Bạn mới sử dụng Veltrix Capital?",
    "Create an Account": "Tạo tài khoản",
    "Support replied": "Bộ phận hỗ trợ đã trả lời",
    "A support agent replied to your live chat.": "Nhân viên hỗ trợ đã trả lời cuộc trò chuyện trực tiếp của bạn.",
    "Send a message to the Veltrix support team.": "Gửi tin nhắn cho nhóm hỗ trợ Veltrix.",
    "Connected · Replies refresh automatically every few seconds.": "Đã kết nối · Câu trả lời tự động làm mới sau vài giây.",
    "Deposit Amount (USD $, Min $100)": "Số tiền nạp (USD $, tối thiểu $100)",
    "Transaction Hash / Reference ID": "Mã băm giao dịch / ID tham chiếu",
    "Upload Transaction Receipt (Image)": "Tải lên biên nhận giao dịch (hình ảnh)",
    "Unlocked Plan": "Gói đã mở khóa",
    "No unlocked plans with available profit": "Không có gói đã mở khóa nào còn lợi nhuận khả dụng",
    "Enter unlocked plan profit": "Nhập lợi nhuận khả dụng của gói",
    "Destination Wallet Address": "Địa chỉ ví nhận",
    "Enter your USDT / BTC / ETH wallet address": "Nhập địa chỉ ví USDT / BTC / ETH của bạn",
    "Submit for Admin Approval": "Gửi để quản trị viên phê duyệt",
  },
  th: {
    "New to Veltrix Capital?": "เพิ่งเริ่มใช้ Veltrix Capital ใช่ไหม?",
    "Create an Account": "สร้างบัญชี",
    "Support replied": "ฝ่ายสนับสนุนตอบกลับแล้ว",
    "A support agent replied to your live chat.": "เจ้าหน้าที่ฝ่ายสนับสนุนตอบกลับแชทสดของคุณแล้ว",
    "Send a message to the Veltrix support team.": "ส่งข้อความถึงทีมสนับสนุน Veltrix",
    "Connected · Replies refresh automatically every few seconds.": "เชื่อมต่อแล้ว · ระบบจะรีเฟรชคำตอบอัตโนมัติทุกสองสามวินาที",
    "Deposit Amount (USD $, Min $100)": "จำนวนเงินฝาก (USD $ ขั้นต่ำ $100)",
    "Transaction Hash / Reference ID": "แฮชธุรกรรม / รหัสอ้างอิง",
    "Upload Transaction Receipt (Image)": "อัปโหลดใบเสร็จธุรกรรม (รูปภาพ)",
    "Unlocked Plan": "แผนที่ปลดล็อกแล้ว",
    "No unlocked plans with available profit": "ไม่มีแผนที่ปลดล็อกแล้วซึ่งมีกำไรพร้อมให้ใช้",
    "Enter unlocked plan profit": "กรอกกำไรที่ใช้ได้ของแผน",
    "Destination Wallet Address": "ที่อยู่กระเป๋าเงินปลายทาง",
    "Enter your USDT / BTC / ETH wallet address": "กรอกที่อยู่กระเป๋า USDT / BTC / ETH ของคุณ",
    "Submit for Admin Approval": "ส่งให้ผู้ดูแลระบบอนุมัติ",
  },
  id: {
    "New to Veltrix Capital?": "Baru bergabung dengan Veltrix Capital?",
    "Create an Account": "Buat akun",
    "Support replied": "Dukungan telah membalas",
    "A support agent replied to your live chat.": "Petugas dukungan telah membalas obrolan langsung Anda.",
    "Send a message to the Veltrix support team.": "Kirim pesan kepada tim dukungan Veltrix.",
    "Connected · Replies refresh automatically every few seconds.": "Terhubung · Balasan diperbarui otomatis setiap beberapa detik.",
    "Deposit Amount (USD $, Min $100)": "Jumlah setoran (USD $, min. $100)",
    "Transaction Hash / Reference ID": "Hash transaksi / ID referensi",
    "Upload Transaction Receipt (Image)": "Unggah bukti transaksi (gambar)",
    "Unlocked Plan": "Paket terbuka",
    "No unlocked plans with available profit": "Tidak ada paket terbuka dengan keuntungan yang tersedia",
    "Enter unlocked plan profit": "Masukkan keuntungan paket yang tersedia",
    "Destination Wallet Address": "Alamat dompet tujuan",
    "Enter your USDT / BTC / ETH wallet address": "Masukkan alamat dompet USDT / BTC / ETH Anda",
    "Submit for Admin Approval": "Kirim untuk persetujuan admin",
  },
  ms: {
    "New to Veltrix Capital?": "Baharu menggunakan Veltrix Capital?",
    "Create an Account": "Cipta akaun",
    "Support replied": "Sokongan telah membalas",
    "A support agent replied to your live chat.": "Ejen sokongan telah membalas sembang langsung anda.",
    "Send a message to the Veltrix support team.": "Hantar mesej kepada pasukan sokongan Veltrix.",
    "Connected · Replies refresh automatically every few seconds.": "Disambungkan · Balasan dikemas kini secara automatik setiap beberapa saat.",
    "Deposit Amount (USD $, Min $100)": "Jumlah deposit (USD $, minimum $100)",
    "Transaction Hash / Reference ID": "Hash transaksi / ID rujukan",
    "Upload Transaction Receipt (Image)": "Muat naik resit transaksi (imej)",
    "Unlocked Plan": "Pelan dibuka",
    "No unlocked plans with available profit": "Tiada pelan dibuka dengan keuntungan tersedia",
    "Enter unlocked plan profit": "Masukkan keuntungan pelan yang tersedia",
    "Destination Wallet Address": "Alamat dompet penerima",
    "Enter your USDT / BTC / ETH wallet address": "Masukkan alamat dompet USDT / BTC / ETH anda",
    "Submit for Admin Approval": "Hantar untuk kelulusan pentadbir",
  },
  tl: {
    "New to Veltrix Capital?": "Bago ka ba sa Veltrix Capital?",
    "Create an Account": "Gumawa ng account",
    "Support replied": "Sumagot ang support",
    "A support agent replied to your live chat.": "Sumagot ang support agent sa iyong live chat.",
    "Send a message to the Veltrix support team.": "Magpadala ng mensahe sa support team ng Veltrix.",
    "Connected · Replies refresh automatically every few seconds.": "Nakakonekta · Awtomatikong nagre-refresh ang mga tugon kada ilang segundo.",
    "Deposit Amount (USD $, Min $100)": "Halaga ng deposito (USD $, minimum $100)",
    "Transaction Hash / Reference ID": "Hash ng transaksyon / Reference ID",
    "Upload Transaction Receipt (Image)": "I-upload ang resibo ng transaksyon (larawan)",
    "Unlocked Plan": "Naka-unlock na plano",
    "No unlocked plans with available profit": "Walang naka-unlock na planong may available na kita",
    "Enter unlocked plan profit": "Ilagay ang available na kita ng plano",
    "Destination Wallet Address": "Address ng wallet na tatanggap",
    "Enter your USDT / BTC / ETH wallet address": "Ilagay ang address ng iyong USDT / BTC / ETH wallet",
    "Submit for Admin Approval": "Ipadala para sa pag-apruba ng admin",
  },
  ro: {
    "New to Veltrix Capital?": "Ești nou la Veltrix Capital?",
    "Create an Account": "Creează un cont",
    "Support replied": "Asistența a răspuns",
    "A support agent replied to your live chat.": "Un agent de asistență a răspuns în chatul tău live.",
    "Send a message to the Veltrix support team.": "Trimite un mesaj echipei de asistență Veltrix.",
    "Connected · Replies refresh automatically every few seconds.": "Conectat · Răspunsurile se actualizează automat la câteva secunde.",
    "Deposit Amount (USD $, Min $100)": "Suma depunerii (USD $, min. $100)",
    "Transaction Hash / Reference ID": "Hash-ul tranzacției / ID de referință",
    "Upload Transaction Receipt (Image)": "Încarcă dovada tranzacției (imagine)",
    "Unlocked Plan": "Plan deblocat",
    "No unlocked plans with available profit": "Nu există planuri deblocate cu profit disponibil",
    "Enter unlocked plan profit": "Introdu profitul disponibil al planului",
    "Destination Wallet Address": "Adresa portofelului destinatar",
    "Enter your USDT / BTC / ETH wallet address": "Introdu adresa portofelului tău USDT / BTC / ETH",
    "Submit for Admin Approval": "Trimite pentru aprobarea administratorului",
  },
  el: {
    "New to Veltrix Capital?": "Νέος στη Veltrix Capital;",
    "Create an Account": "Δημιουργία λογαριασμού",
    "Support replied": "Η υποστήριξη απάντησε",
    "A support agent replied to your live chat.": "Ένας εκπρόσωπος υποστήριξης απάντησε στη ζωντανή συνομιλία σας.",
    "Send a message to the Veltrix support team.": "Στείλτε μήνυμα στην ομάδα υποστήριξης της Veltrix.",
    "Connected · Replies refresh automatically every few seconds.": "Συνδέθηκε · Οι απαντήσεις ανανεώνονται αυτόματα κάθε λίγα δευτερόλεπτα.",
    "Deposit Amount (USD $, Min $100)": "Ποσό κατάθεσης (USD $, ελάχ. $100)",
    "Transaction Hash / Reference ID": "Hash συναλλαγής / Αναγνωριστικό αναφοράς",
    "Upload Transaction Receipt (Image)": "Μεταφόρτωση απόδειξης συναλλαγής (εικόνα)",
    "Unlocked Plan": "Ξεκλειδωμένο πρόγραμμα",
    "No unlocked plans with available profit": "Δεν υπάρχουν ξεκλειδωμένα προγράμματα με διαθέσιμο κέρδος",
    "Enter unlocked plan profit": "Εισαγάγετε το διαθέσιμο κέρδος του προγράμματος",
    "Destination Wallet Address": "Διεύθυνση πορτοφολιού παραλήπτη",
    "Enter your USDT / BTC / ETH wallet address": "Εισαγάγετε τη διεύθυνση πορτοφολιού USDT / BTC / ETH",
    "Submit for Admin Approval": "Υποβολή για έγκριση διαχειριστή",
  },
  cs: {
    "New to Veltrix Capital?": "Jste ve Veltrix Capital noví?",
    "Create an Account": "Vytvořit účet",
    "Support replied": "Podpora odpověděla",
    "A support agent replied to your live chat.": "Pracovník podpory odpověděl v živém chatu.",
    "Send a message to the Veltrix support team.": "Napište týmu podpory Veltrix.",
    "Connected · Replies refresh automatically every few seconds.": "Připojeno · Odpovědi se automaticky obnovují každých několik sekund.",
    "Deposit Amount (USD $, Min $100)": "Částka vkladu (USD $, min. $100)",
    "Transaction Hash / Reference ID": "Hash transakce / referenční ID",
    "Upload Transaction Receipt (Image)": "Nahrát potvrzení transakce (obrázek)",
    "Unlocked Plan": "Odemčený plán",
    "No unlocked plans with available profit": "Žádné odemčené plány s dostupným ziskem",
    "Enter unlocked plan profit": "Zadejte dostupný zisk plánu",
    "Destination Wallet Address": "Adresa cílové peněženky",
    "Enter your USDT / BTC / ETH wallet address": "Zadejte adresu své peněženky USDT / BTC / ETH",
    "Submit for Admin Approval": "Odeslat ke schválení správcem",
  },
  sv: {
    "New to Veltrix Capital?": "Ny hos Veltrix Capital?",
    "Create an Account": "Skapa ett konto",
    "Support replied": "Support har svarat",
    "A support agent replied to your live chat.": "En supportmedarbetare har svarat i din livechatt.",
    "Send a message to the Veltrix support team.": "Skicka ett meddelande till Veltrix supportteam.",
    "Connected · Replies refresh automatically every few seconds.": "Ansluten · Svaren uppdateras automatiskt med några sekunders mellanrum.",
    "Deposit Amount (USD $, Min $100)": "Insättningsbelopp (USD $, minst $100)",
    "Transaction Hash / Reference ID": "Transaktionshash / referens-ID",
    "Upload Transaction Receipt (Image)": "Ladda upp transaktionskvitto (bild)",
    "Unlocked Plan": "Upplåst plan",
    "No unlocked plans with available profit": "Inga upplåsta planer med tillgänglig vinst",
    "Enter unlocked plan profit": "Ange planens tillgängliga vinst",
    "Destination Wallet Address": "Mottagarens plånboksadress",
    "Enter your USDT / BTC / ETH wallet address": "Ange din USDT / BTC / ETH-plånboksadress",
    "Submit for Admin Approval": "Skicka för administratörens godkännande",
  },
  hu: {
    "New to Veltrix Capital?": "Új vagy a Veltrix Capitalnál?",
    "Create an Account": "Fiók létrehozása",
    "Support replied": "Az ügyfélszolgálat válaszolt",
    "A support agent replied to your live chat.": "Az ügyfélszolgálat munkatársa válaszolt az élő csevegésben.",
    "Send a message to the Veltrix support team.": "Küldj üzenetet a Veltrix ügyfélszolgálatának.",
    "Connected · Replies refresh automatically every few seconds.": "Kapcsolódva · A válaszok néhány másodpercenként automatikusan frissülnek.",
    "Deposit Amount (USD $, Min $100)": "Befizetés összege (USD $, minimum $100)",
    "Transaction Hash / Reference ID": "Tranzakcióhash / hivatkozási azonosító",
    "Upload Transaction Receipt (Image)": "Tranzakciós bizonylat feltöltése (kép)",
    "Unlocked Plan": "Feloldott csomag",
    "No unlocked plans with available profit": "Nincs elérhető nyereséggel rendelkező feloldott csomag",
    "Enter unlocked plan profit": "Add meg a csomag elérhető nyereségét",
    "Destination Wallet Address": "Fogadó pénztárca címe",
    "Enter your USDT / BTC / ETH wallet address": "Add meg az USDT / BTC / ETH pénztárcacímedet",
    "Submit for Admin Approval": "Beküldés adminisztrátori jóváhagyásra",
  },
  sw: {
    "New to Veltrix Capital?": "Je, wewe ni mgeni katika Veltrix Capital?",
    "Create an Account": "Fungua akaunti",
    "Support replied": "Usaidizi umejibu",
    "A support agent replied to your live chat.": "Mwakilishi wa usaidizi amejibu gumzo lako la moja kwa moja.",
    "Send a message to the Veltrix support team.": "Tuma ujumbe kwa timu ya usaidizi ya Veltrix.",
    "Connected · Replies refresh automatically every few seconds.": "Imeunganishwa · Majibu huonyeshwa upya kiotomatiki kila baada ya sekunde chache.",
    "Deposit Amount (USD $, Min $100)": "Kiasi cha amana (USD $, kiwango cha chini $100)",
    "Transaction Hash / Reference ID": "Hashi ya muamala / Kitambulisho cha rejeleo",
    "Upload Transaction Receipt (Image)": "Pakia risiti ya muamala (picha)",
    "Unlocked Plan": "Mpango uliofunguliwa",
    "No unlocked plans with available profit": "Hakuna mpango uliofunguliwa wenye faida inayopatikana",
    "Enter unlocked plan profit": "Weka faida inayopatikana ya mpango",
    "Destination Wallet Address": "Anwani ya pochi ya mpokeaji",
    "Enter your USDT / BTC / ETH wallet address": "Weka anwani yako ya pochi ya USDT / BTC / ETH",
    "Submit for Admin Approval": "Wasilisha kwa idhini ya msimamizi",
  },
};
Object.entries(localizedRemainingUi).forEach(([language, phrases]) => {
  if (!translations[language]) translations[language] = {};
  Object.assign(translations[language], phrases);
});

const localizedNetworkWarnings = {
  en: {
    "Send only the exact asset and network displayed above (for example, USDT TRC20 or ETH ERC20). Sending another coin or using a different network can cause permanent loss of funds.": "Send only the exact asset and network displayed above (for example, USDT TRC20 or ETH ERC20). Sending another coin or using a different network can cause permanent loss of funds.",
    "Enter a wallet address on the matching network: USDT TRC20, ETH ERC20 / Ethereum Mainnet, or BTC. A mismatched network can cause permanent loss of funds.": "Enter a wallet address on the matching network: USDT TRC20, ETH ERC20 / Ethereum Mainnet, or BTC. A mismatched network can cause permanent loss of funds.",
  },
  es: {
    "Send only the exact asset and network displayed above (for example, USDT TRC20 or ETH ERC20). Sending another coin or using a different network can cause permanent loss of funds.": "Envía únicamente el activo y la red exactos que se muestran arriba (por ejemplo, USDT TRC20 o ETH ERC20). Enviar otra moneda o usar una red diferente puede causar la pérdida permanente de los fondos.",
    "Enter a wallet address on the matching network: USDT TRC20, ETH ERC20 / Ethereum Mainnet, or BTC. A mismatched network can cause permanent loss of funds.": "Introduce una dirección de cartera de la red correspondiente: USDT TRC20, ETH ERC20 / Ethereum Mainnet o BTC. Una red incompatible puede causar la pérdida permanente de los fondos.",
  },
  fr: {
    "Send only the exact asset and network displayed above (for example, USDT TRC20 or ETH ERC20). Sending another coin or using a different network can cause permanent loss of funds.": "Envoyez uniquement l’actif et le réseau exacts indiqués ci-dessus (par exemple, USDT TRC20 ou ETH ERC20). L’envoi d’une autre monnaie ou l’utilisation d’un autre réseau peut entraîner une perte définitive des fonds.",
    "Enter a wallet address on the matching network: USDT TRC20, ETH ERC20 / Ethereum Mainnet, or BTC. A mismatched network can cause permanent loss of funds.": "Saisissez une adresse de portefeuille sur le réseau correspondant : USDT TRC20, ETH ERC20 / Ethereum Mainnet ou BTC. Un réseau incompatible peut entraîner une perte définitive des fonds.",
  },
  de: {
    "Send only the exact asset and network displayed above (for example, USDT TRC20 or ETH ERC20). Sending another coin or using a different network can cause permanent loss of funds.": "Senden Sie ausschließlich den oben angezeigten Vermögenswert über das angezeigte Netzwerk (z. B. USDT TRC20 oder ETH ERC20). Das Senden einer anderen Kryptowährung oder über ein anderes Netzwerk kann zum dauerhaften Verlust führen.",
    "Enter a wallet address on the matching network: USDT TRC20, ETH ERC20 / Ethereum Mainnet, or BTC. A mismatched network can cause permanent loss of funds.": "Geben Sie eine Wallet-Adresse für das passende Netzwerk ein: USDT TRC20, ETH ERC20 / Ethereum Mainnet oder BTC. Ein falsches Netzwerk kann zum dauerhaften Verlust führen.",
  },
  pl: {
    "Send only the exact asset and network displayed above (for example, USDT TRC20 or ETH ERC20). Sending another coin or using a different network can cause permanent loss of funds.": "Wysyłaj wyłącznie wskazane powyżej aktywo w podanej sieci (np. USDT TRC20 lub ETH ERC20). Wysłanie innej monety lub użycie innej sieci może spowodować trwałą utratę środków.",
    "Enter a wallet address on the matching network: USDT TRC20, ETH ERC20 / Ethereum Mainnet, or BTC. A mismatched network can cause permanent loss of funds.": "Wpisz adres portfela zgodny z siecią: USDT TRC20, ETH ERC20 / Ethereum Mainnet lub BTC. Niezgodna sieć może spowodować trwałą utratę środków.",
  },
  uk: {
    "Send only the exact asset and network displayed above (for example, USDT TRC20 or ETH ERC20). Sending another coin or using a different network can cause permanent loss of funds.": "Надсилайте лише вказаний вище актив через зазначену мережу (наприклад, USDT TRC20 або ETH ERC20). Надсилання іншої монети чи використання іншої мережі може призвести до безповоротної втрати коштів.",
    "Enter a wallet address on the matching network: USDT TRC20, ETH ERC20 / Ethereum Mainnet, or BTC. A mismatched network can cause permanent loss of funds.": "Введіть адресу гаманця для відповідної мережі: USDT TRC20, ETH ERC20 / Ethereum Mainnet або BTC. Невідповідна мережа може призвести до безповоротної втрати коштів.",
  },
  ru: {
    "Send only the exact asset and network displayed above (for example, USDT TRC20 or ETH ERC20). Sending another coin or using a different network can cause permanent loss of funds.": "Отправляйте только указанный выше актив в выбранной сети (например, USDT TRC20 или ETH ERC20). Отправка другой монеты или использование другой сети может привести к безвозвратной потере средств.",
    "Enter a wallet address on the matching network: USDT TRC20, ETH ERC20 / Ethereum Mainnet, or BTC. A mismatched network can cause permanent loss of funds.": "Введите адрес кошелька в соответствующей сети: USDT TRC20, ETH ERC20 / Ethereum Mainnet или BTC. Неверно выбранная сеть может привести к безвозвратной потере средств.",
  },
  pt: {
    "Send only the exact asset and network displayed above (for example, USDT TRC20 or ETH ERC20). Sending another coin or using a different network can cause permanent loss of funds.": "Envie somente o ativo e a rede exatos exibidos acima (por exemplo, USDT TRC20 ou ETH ERC20). Enviar outra moeda ou usar uma rede diferente pode causar perda permanente dos fundos.",
    "Enter a wallet address on the matching network: USDT TRC20, ETH ERC20 / Ethereum Mainnet, or BTC. A mismatched network can cause permanent loss of funds.": "Insira um endereço de carteira na rede correspondente: USDT TRC20, ETH ERC20 / Ethereum Mainnet ou BTC. Uma rede incompatível pode causar perda permanente dos fundos.",
  },
  it: {
    "Send only the exact asset and network displayed above (for example, USDT TRC20 or ETH ERC20). Sending another coin or using a different network can cause permanent loss of funds.": "Invia esclusivamente l’asset e la rete indicati sopra (ad esempio, USDT TRC20 o ETH ERC20). Inviare un’altra moneta o usare una rete diversa può causare la perdita permanente dei fondi.",
    "Enter a wallet address on the matching network: USDT TRC20, ETH ERC20 / Ethereum Mainnet, or BTC. A mismatched network can cause permanent loss of funds.": "Inserisci un indirizzo wallet sulla rete corrispondente: USDT TRC20, ETH ERC20 / Ethereum Mainnet o BTC. Una rete non corrispondente può causare la perdita permanente dei fondi.",
  },
  nl: {
    "Send only the exact asset and network displayed above (for example, USDT TRC20 or ETH ERC20). Sending another coin or using a different network can cause permanent loss of funds.": "Verstuur uitsluitend het hierboven weergegeven activum via het weergegeven netwerk (bijvoorbeeld USDT TRC20 of ETH ERC20). Een andere munt of een ander netwerk gebruiken kan leiden tot permanent verlies van tegoed.",
    "Enter a wallet address on the matching network: USDT TRC20, ETH ERC20 / Ethereum Mainnet, or BTC. A mismatched network can cause permanent loss of funds.": "Voer een walletadres in voor het juiste netwerk: USDT TRC20, ETH ERC20 / Ethereum Mainnet of BTC. Een verkeerd netwerk kan leiden tot permanent verlies van tegoed.",
  },
  tr: {
    "Send only the exact asset and network displayed above (for example, USDT TRC20 or ETH ERC20). Sending another coin or using a different network can cause permanent loss of funds.": "Yalnızca yukarıda gösterilen varlığı ve ağı kullanarak gönderim yapın (ör. USDT TRC20 veya ETH ERC20). Başka bir coin göndermek ya da farklı bir ağ kullanmak fonların kalıcı olarak kaybolmasına neden olabilir.",
    "Enter a wallet address on the matching network: USDT TRC20, ETH ERC20 / Ethereum Mainnet, or BTC. A mismatched network can cause permanent loss of funds.": "Eşleşen ağ için bir cüzdan adresi girin: USDT TRC20, ETH ERC20 / Ethereum Mainnet veya BTC. Yanlış ağ fonların kalıcı olarak kaybolmasına neden olabilir.",
  },
  ar: {
    "Send only the exact asset and network displayed above (for example, USDT TRC20 or ETH ERC20). Sending another coin or using a different network can cause permanent loss of funds.": "أرسل الأصل والشبكة المحددين أعلاه فقط (مثل USDT TRC20 أو ETH ERC20). قد يؤدي إرسال عملة أخرى أو استخدام شبكة مختلفة إلى فقدان الأموال نهائيًا.",
    "Enter a wallet address on the matching network: USDT TRC20, ETH ERC20 / Ethereum Mainnet, or BTC. A mismatched network can cause permanent loss of funds.": "أدخل عنوان محفظة على الشبكة المطابقة: USDT TRC20 أو ETH ERC20 / Ethereum Mainnet أو BTC. قد يؤدي اختلاف الشبكة إلى فقدان الأموال نهائيًا.",
  },
  hi: {
    "Send only the exact asset and network displayed above (for example, USDT TRC20 or ETH ERC20). Sending another coin or using a different network can cause permanent loss of funds.": "केवल ऊपर दिखाए गए एसेट को उसी नेटवर्क पर भेजें (जैसे USDT TRC20 या ETH ERC20)। दूसरी कॉइन भेजने या अलग नेटवर्क इस्तेमाल करने से धन हमेशा के लिए खो सकता है।",
    "Enter a wallet address on the matching network: USDT TRC20, ETH ERC20 / Ethereum Mainnet, or BTC. A mismatched network can cause permanent loss of funds.": "मिलते-जुलते नेटवर्क का वॉलेट पता दर्ज करें: USDT TRC20, ETH ERC20 / Ethereum Mainnet, या BTC। गलत नेटवर्क से धन हमेशा के लिए खो सकता है।",
  },
  bn: {
    "Send only the exact asset and network displayed above (for example, USDT TRC20 or ETH ERC20). Sending another coin or using a different network can cause permanent loss of funds.": "শুধু উপরে দেখানো নির্দিষ্ট অ্যাসেটটি সেই নেটওয়ার্কেই পাঠান (যেমন USDT TRC20 বা ETH ERC20)। অন্য কয়েন পাঠালে বা ভিন্ন নেটওয়ার্ক ব্যবহার করলে অর্থ স্থায়ীভাবে হারাতে পারেন।",
    "Enter a wallet address on the matching network: USDT TRC20, ETH ERC20 / Ethereum Mainnet, or BTC. A mismatched network can cause permanent loss of funds.": "মিল থাকা নেটওয়ার্কের ওয়ালেট ঠিকানা দিন: USDT TRC20, ETH ERC20 / Ethereum Mainnet, অথবা BTC। নেটওয়ার্ক না মিললে অর্থ স্থায়ীভাবে হারাতে পারেন।",
  },
  ur: {
    "Send only the exact asset and network displayed above (for example, USDT TRC20 or ETH ERC20). Sending another coin or using a different network can cause permanent loss of funds.": "صرف اوپر دکھایا گیا عین اثاثہ اسی نیٹ ورک پر بھیجیں (مثلاً USDT TRC20 یا ETH ERC20)۔ دوسری کرنسی بھیجنے یا مختلف نیٹ ورک استعمال کرنے سے رقم مستقل طور پر ضائع ہو سکتی ہے۔",
    "Enter a wallet address on the matching network: USDT TRC20, ETH ERC20 / Ethereum Mainnet, or BTC. A mismatched network can cause permanent loss of funds.": "مطابق نیٹ ورک کا والیٹ ایڈریس درج کریں: USDT TRC20، ETH ERC20 / Ethereum Mainnet، یا BTC۔ غلط نیٹ ورک سے رقم مستقل طور پر ضائع ہو سکتی ہے۔",
  },
  zh: {
    "Send only the exact asset and network displayed above (for example, USDT TRC20 or ETH ERC20). Sending another coin or using a different network can cause permanent loss of funds.": "请仅通过上方显示的网络发送指定资产（例如 USDT TRC20 或 ETH ERC20）。发送其他币种或使用不同网络可能导致资金永久损失。",
    "Enter a wallet address on the matching network: USDT TRC20, ETH ERC20 / Ethereum Mainnet, or BTC. A mismatched network can cause permanent loss of funds.": "请输入与网络匹配的钱包地址：USDT TRC20、ETH ERC20 / Ethereum Mainnet 或 BTC。网络不匹配可能导致资金永久损失。",
  },
  ja: {
    "Send only the exact asset and network displayed above (for example, USDT TRC20 or ETH ERC20). Sending another coin or using a different network can cause permanent loss of funds.": "上に表示された資産を、表示されたネットワークでのみ送金してください（例：USDT TRC20、ETH ERC20）。別のコインやネットワークで送ると、資金を永久に失う可能性があります。",
    "Enter a wallet address on the matching network: USDT TRC20, ETH ERC20 / Ethereum Mainnet, or BTC. A mismatched network can cause permanent loss of funds.": "対応するネットワークのウォレットアドレスを入力してください：USDT TRC20、ETH ERC20 / Ethereum Mainnet、またはBTC。異なるネットワークでは資金を永久に失う可能性があります。",
  },
  ko: {
    "Send only the exact asset and network displayed above (for example, USDT TRC20 or ETH ERC20). Sending another coin or using a different network can cause permanent loss of funds.": "위에 표시된 자산만 해당 네트워크로 보내세요(예: USDT TRC20 또는 ETH ERC20). 다른 코인을 보내거나 다른 네트워크를 사용하면 자금이 영구적으로 손실될 수 있습니다.",
    "Enter a wallet address on the matching network: USDT TRC20, ETH ERC20 / Ethereum Mainnet, or BTC. A mismatched network can cause permanent loss of funds.": "일치하는 네트워크의 지갑 주소를 입력하세요: USDT TRC20, ETH ERC20 / Ethereum Mainnet 또는 BTC. 네트워크가 일치하지 않으면 자금이 영구적으로 손실될 수 있습니다.",
  },
  vi: {
    "Send only the exact asset and network displayed above (for example, USDT TRC20 or ETH ERC20). Sending another coin or using a different network can cause permanent loss of funds.": "Chỉ gửi đúng tài sản qua mạng được hiển thị ở trên (ví dụ: USDT TRC20 hoặc ETH ERC20). Gửi loại tiền khác hoặc dùng mạng khác có thể khiến bạn mất tiền vĩnh viễn.",
    "Enter a wallet address on the matching network: USDT TRC20, ETH ERC20 / Ethereum Mainnet, or BTC. A mismatched network can cause permanent loss of funds.": "Nhập địa chỉ ví trên mạng tương ứng: USDT TRC20, ETH ERC20 / Ethereum Mainnet hoặc BTC. Mạng không khớp có thể khiến bạn mất tiền vĩnh viễn.",
  },
  th: {
    "Send only the exact asset and network displayed above (for example, USDT TRC20 or ETH ERC20). Sending another coin or using a different network can cause permanent loss of funds.": "ส่งเฉพาะสินทรัพย์และเครือข่ายที่แสดงไว้ด้านบนเท่านั้น (เช่น USDT TRC20 หรือ ETH ERC20) การส่งเหรียญอื่นหรือใช้เครือข่ายอื่นอาจทำให้สูญเสียเงินอย่างถาวร",
    "Enter a wallet address on the matching network: USDT TRC20, ETH ERC20 / Ethereum Mainnet, or BTC. A mismatched network can cause permanent loss of funds.": "กรอกที่อยู่กระเป๋าเงินบนเครือข่ายที่ตรงกัน: USDT TRC20, ETH ERC20 / Ethereum Mainnet หรือ BTC เครือข่ายที่ไม่ตรงกันอาจทำให้สูญเสียเงินอย่างถาวร",
  },
  id: {
    "Send only the exact asset and network displayed above (for example, USDT TRC20 or ETH ERC20). Sending another coin or using a different network can cause permanent loss of funds.": "Kirim hanya aset dan jaringan yang persis ditampilkan di atas (misalnya USDT TRC20 atau ETH ERC20). Mengirim koin lain atau menggunakan jaringan berbeda dapat menyebabkan dana hilang permanen.",
    "Enter a wallet address on the matching network: USDT TRC20, ETH ERC20 / Ethereum Mainnet, or BTC. A mismatched network can cause permanent loss of funds.": "Masukkan alamat dompet pada jaringan yang sesuai: USDT TRC20, ETH ERC20 / Ethereum Mainnet, atau BTC. Jaringan yang tidak cocok dapat menyebabkan dana hilang permanen.",
  },
  ms: {
    "Send only the exact asset and network displayed above (for example, USDT TRC20 or ETH ERC20). Sending another coin or using a different network can cause permanent loss of funds.": "Hantar hanya aset dan rangkaian tepat yang dipaparkan di atas (contohnya USDT TRC20 atau ETH ERC20). Menghantar syiling lain atau menggunakan rangkaian berbeza boleh menyebabkan dana hilang secara kekal.",
    "Enter a wallet address on the matching network: USDT TRC20, ETH ERC20 / Ethereum Mainnet, or BTC. A mismatched network can cause permanent loss of funds.": "Masukkan alamat dompet pada rangkaian yang sepadan: USDT TRC20, ETH ERC20 / Ethereum Mainnet atau BTC. Rangkaian yang tidak sepadan boleh menyebabkan dana hilang secara kekal.",
  },
  tl: {
    "Send only the exact asset and network displayed above (for example, USDT TRC20 or ETH ERC20). Sending another coin or using a different network can cause permanent loss of funds.": "Ipadala lamang ang eksaktong asset sa network na ipinapakita sa itaas (halimbawa, USDT TRC20 o ETH ERC20). Ang pagpapadala ng ibang coin o paggamit ng ibang network ay maaaring magdulot ng permanenteng pagkawala ng pondo.",
    "Enter a wallet address on the matching network: USDT TRC20, ETH ERC20 / Ethereum Mainnet, or BTC. A mismatched network can cause permanent loss of funds.": "Ilagay ang wallet address na tugma sa network: USDT TRC20, ETH ERC20 / Ethereum Mainnet, o BTC. Ang maling network ay maaaring magdulot ng permanenteng pagkawala ng pondo.",
  },
  ro: {
    "Send only the exact asset and network displayed above (for example, USDT TRC20 or ETH ERC20). Sending another coin or using a different network can cause permanent loss of funds.": "Trimite doar activul și prin rețeaua afișate mai sus (de exemplu, USDT TRC20 sau ETH ERC20). Trimiterea altei monede sau folosirea altei rețele poate duce la pierderea definitivă a fondurilor.",
    "Enter a wallet address on the matching network: USDT TRC20, ETH ERC20 / Ethereum Mainnet, or BTC. A mismatched network can cause permanent loss of funds.": "Introdu o adresă de portofel în rețeaua corespunzătoare: USDT TRC20, ETH ERC20 / Ethereum Mainnet sau BTC. O rețea nepotrivită poate duce la pierderea definitivă a fondurilor.",
  },
  el: {
    "Send only the exact asset and network displayed above (for example, USDT TRC20 or ETH ERC20). Sending another coin or using a different network can cause permanent loss of funds.": "Στείλτε μόνο το συγκεκριμένο περιουσιακό στοιχείο μέσω του δικτύου που εμφανίζεται παραπάνω (π.χ. USDT TRC20 ή ETH ERC20). Η αποστολή άλλου νομίσματος ή μέσω διαφορετικού δικτύου μπορεί να προκαλέσει οριστική απώλεια χρημάτων.",
    "Enter a wallet address on the matching network: USDT TRC20, ETH ERC20 / Ethereum Mainnet, or BTC. A mismatched network can cause permanent loss of funds.": "Εισαγάγετε διεύθυνση πορτοφολιού στο αντίστοιχο δίκτυο: USDT TRC20, ETH ERC20 / Ethereum Mainnet ή BTC. Η χρήση διαφορετικού δικτύου μπορεί να προκαλέσει οριστική απώλεια χρημάτων.",
  },
  cs: {
    "Send only the exact asset and network displayed above (for example, USDT TRC20 or ETH ERC20). Sending another coin or using a different network can cause permanent loss of funds.": "Odesílejte pouze uvedené aktivum přes zobrazenou síť (například USDT TRC20 nebo ETH ERC20). Odeslání jiné měny nebo použití jiné sítě může způsobit trvalou ztrátu prostředků.",
    "Enter a wallet address on the matching network: USDT TRC20, ETH ERC20 / Ethereum Mainnet, or BTC. A mismatched network can cause permanent loss of funds.": "Zadejte adresu peněženky pro odpovídající síť: USDT TRC20, ETH ERC20 / Ethereum Mainnet nebo BTC. Nesprávná síť může způsobit trvalou ztrátu prostředků.",
  },
  sv: {
    "Send only the exact asset and network displayed above (for example, USDT TRC20 or ETH ERC20). Sending another coin or using a different network can cause permanent loss of funds.": "Skicka endast den tillgång och det nätverk som visas ovan (till exempel USDT TRC20 eller ETH ERC20). Om du skickar en annan valuta eller använder ett annat nätverk kan pengarna gå förlorade permanent.",
    "Enter a wallet address on the matching network: USDT TRC20, ETH ERC20 / Ethereum Mainnet, or BTC. A mismatched network can cause permanent loss of funds.": "Ange en plånboksadress för rätt nätverk: USDT TRC20, ETH ERC20 / Ethereum Mainnet eller BTC. Fel nätverk kan leda till permanent förlust av pengar.",
  },
  hu: {
    "Send only the exact asset and network displayed above (for example, USDT TRC20 or ETH ERC20). Sending another coin or using a different network can cause permanent loss of funds.": "Kizárólag a fent megjelenített eszközt és hálózatot használja (például USDT TRC20 vagy ETH ERC20). Más coin küldése vagy eltérő hálózat használata a pénz végleges elvesztését okozhatja.",
    "Enter a wallet address on the matching network: USDT TRC20, ETH ERC20 / Ethereum Mainnet, or BTC. A mismatched network can cause permanent loss of funds.": "A megfelelő hálózathoz tartozó tárcacímet adja meg: USDT TRC20, ETH ERC20 / Ethereum Mainnet vagy BTC. A nem megfelelő hálózat a pénz végleges elvesztését okozhatja.",
  },
  sw: {
    "Send only the exact asset and network displayed above (for example, USDT TRC20 or ETH ERC20). Sending another coin or using a different network can cause permanent loss of funds.": "Tuma mali na mtandao unaoonyeshwa hapo juu pekee (kwa mfano, USDT TRC20 au ETH ERC20). Kutuma sarafu nyingine au kutumia mtandao tofauti kunaweza kusababisha upotevu wa fedha wa kudumu.",
    "Enter a wallet address on the matching network: USDT TRC20, ETH ERC20 / Ethereum Mainnet, or BTC. A mismatched network can cause permanent loss of funds.": "Weka anwani ya pochi inayolingana na mtandao: USDT TRC20, ETH ERC20 / Ethereum Mainnet, au BTC. Mtandao usiolingana unaweza kusababisha upotevu wa fedha wa kudumu.",
  },
};
Object.entries(localizedNetworkWarnings).forEach(([language, phrases]) => {
  if (!translations[language]) translations[language] = {};
  Object.assign(translations[language], phrases);
});

const localizedWithdrawalAmountLabels = {
  es: "Importe del retiro (USD $)",
  fr: "Montant du retrait (USD $)",
  de: "Auszahlungsbetrag (USD $)",
  pt: "Valor do saque (USD $)",
  it: "Importo del prelievo (USD $)",
  nl: "Opnamebedrag (USD $)",
  pl: "Kwota wypłaty (USD $)",
  uk: "Сума виведення (USD $)",
  ru: "Сумма вывода (USD $)",
  tr: "Çekim tutarı (USD $)",
  ar: "مبلغ السحب (USD $)",
  hi: "निकासी राशि (USD $)",
  bn: "উত্তোলনের পরিমাণ (USD $)",
  ur: "رقم نکالنے کی رقم (USD $)",
  zh: "提款金额 (USD $)",
  ja: "出金額 (USD $)",
  ko: "출금 금액 (USD $)",
  vi: "Số tiền rút (USD $)",
  th: "จำนวนเงินถอน (USD $)",
  id: "Jumlah penarikan (USD $)",
  ms: "Jumlah pengeluaran (USD $)",
  tl: "Halaga ng withdrawal (USD $)",
  ro: "Suma retragerii (USD $)",
  el: "Ποσό ανάληψης (USD $)",
  cs: "Částka výběru (USD $)",
  sv: "Uttagsbelopp (USD $)",
  hu: "Kifizetés összege (USD $)",
  sw: "Kiasi cha utoaji (USD $)",
};
Object.entries(localizedWithdrawalAmountLabels).forEach(([language, label]) => {
  translations[language]["Withdrawal Amount (USD $)"] = label;
});

const requestedPageTranslations = {
  es: {
    "Join investors worldwide on": "Únete a inversores de todo el mundo en",
    "Start from": "Empieza con",
    across: "en",
    and: "y",
    "daily plans.": "planes diarios.",
    "Recent Activity": "Actividad reciente",
    "Live investor transactions — updated in real time.": "Transacciones de inversores en vivo — actualizadas en tiempo real.",
    "A simple breakdown of how deposited funds are put to work.": "Un resumen sencillo de cómo se utilizan los fondos depositados.",
    "1. Buying Low & Selling High Automatically": "1. Comprar barato y vender caro automáticamente",
    "Just like buying goods where prices are cheaper and selling where prices are higher, our system watches crypto prices across exchanges and captures small price differences quickly.": "Como al comprar productos a bajo precio y venderlos a uno más alto, nuestro sistema observa los precios de las criptomonedas en varios exchanges y aprovecha rápidamente pequeñas diferencias.",
    "2. Earning Fees From Crypto Swaps": "2. Ganar comisiones con intercambios de criptomonedas",
    "Every day, people exchange one digital coin for another. Pooled funds help provide liquidity for those swaps and earn a small share of trading fees.": "Cada día, las personas intercambian una moneda digital por otra. Los fondos agrupados aportan liquidez a esos intercambios y generan una pequeña parte de las comisiones.",
    "3. Rewards From Supporting Networks": "3. Recompensas por apoyar redes",
    "Some blockchains reward holders who lock coins to help keep the network active and secure—similar to earning steady rewards on locked balances.": "Algunas cadenas de bloques recompensan a quienes bloquean monedas para mantener la red activa y segura, de forma similar a obtener recompensas constantes por saldos bloqueados.",
    "4. Reserve & Risk Control": "4. Reserva y control del riesgo",
    "Funds are spread across pools rather than placed in a single spot, with a reserve kept to support smooth daily profit tracking and scheduled withdrawals.": "Los fondos se distribuyen entre varios grupos en lugar de concentrarse en uno solo, y se mantiene una reserva para facilitar el seguimiento diario de ganancias y los retiros programados.",
    "Start investing globally from $100 across Standard, Pro, or VIP plans.": "Empieza a invertir a nivel global desde $100 en los planes Standard, Pro o VIP.",
    "Enter your country": "Introduce tu país",
    "Referral Code (optional)": "Código de referido (opcional)",
    "Enter referral code": "Introduce el código de referido",
    "Withdrawal Password": "Contraseña de retiro",
    "Choose a withdrawal password": "Elige una contraseña de retiro",
    "I am 18 or older": "Tengo 18 años o más",
    "Bonus Balance": "Saldo de bonificación",
    "$5 welcome · $3 referral. Unlocks after first deposit (or referral's deposit).": "Bono de bienvenida de $5 · $3 por referido. Se desbloquea con el primer depósito (o el depósito del referido).",
    "Referral Link": "Enlace de referido",
    "Share your unique link. Earn a flat $3.00 bonus when a referred investor registers.": "Comparte tu enlace único. Recibe un bono fijo de $3.00 cuando se registre un inversor referido.",
    "Your referral code:": "Tu código de referido:",
    "Your referral link": "Tu enlace de referido",
    "Copy Link": "Copiar enlace",
    "Platform Receiving Wallet Address": "Dirección del monedero receptor de la plataforma",
    "Exact Crypto Amount to Send": "Cantidad exacta de criptomonedas que debes enviar",
    "Loading current USD rates...": "Cargando los tipos de cambio actuales del USD...",
    "Rate: 1 {symbol} = ${rate} USD. Send this exact amount to the wallet address above.": "Tipo de cambio: 1 {symbol} = ${rate} USD. Envía esta cantidad exacta a la dirección del monedero indicada.",
    "A valid USD rate is not available for this network.": "No hay un tipo de cambio USD válido disponible para esta red.",
    "Enter a deposit amount": "Introduce un importe de depósito",
    "Rate unavailable": "Tipo de cambio no disponible",
    "Incorrect email or password": "Correo electrónico o contraseña incorrectos",
    "Unable to sign in. Please try again.": "No se pudo iniciar sesión. Inténtalo de nuevo.",
    "Please fill in your name, email, country, and phone number.": "Completa tu nombre, correo electrónico, país y número de teléfono.",
    "Enter a valid email address.": "Introduce una dirección de correo electrónico válida.",
    "Confirm that you are 18 or older to register.": "Confirma que tienes 18 años o más para registrarte.",
    "Password must be at least 6 characters.": "La contraseña debe tener al menos 6 caracteres.",
    "Withdrawal password updated.": "Contraseña de retiro actualizada.",
    "Minimum 8 characters": "Mínimo 8 caracteres",
    "Re-enter password": "Vuelve a introducir la contraseña",
    "Used to authorize withdrawals. You can change this later in your dashboard.": "Se utiliza para autorizar retiros. Puedes cambiarla más adelante en tu panel.",
    "Select a country to validate the matching dialing code.": "Selecciona un país para validar el prefijo telefónico correspondiente.",
    "Expected format for {country}: {example}": "Formato esperado para {country}: {example}",
    "Matched {country}: {normalized}": "Coincide con {country}: {normalized}",
    "Choose a country first.": "Primero elige un país.",
    "Enter a valid international phone number.": "Introduce un número de teléfono internacional válido.",
  },
  fr: {
    "Join investors worldwide on": "Rejoignez des investisseurs du monde entier sur",
    "Start from": "Commencez à partir de",
    across: "avec",
    and: "et",
    "daily plans.": "plans quotidiens.",
    "Recent Activity": "Activité récente",
    "Live investor transactions — updated in real time.": "Transactions des investisseurs en direct — mises à jour en temps réel.",
    "A simple breakdown of how deposited funds are put to work.": "Une explication simple de la manière dont les fonds déposés sont utilisés.",
    "1. Buying Low & Selling High Automatically": "1. Acheter bas et vendre haut automatiquement",
    "Just like buying goods where prices are cheaper and selling where prices are higher, our system watches crypto prices across exchanges and captures small price differences quickly.": "Comme pour l’achat de biens à bas prix puis leur revente à un prix plus élevé, notre système surveille les cours des cryptomonnaies sur plusieurs plateformes et saisit rapidement les petits écarts de prix.",
    "2. Earning Fees From Crypto Swaps": "2. Gagner des frais sur les échanges de cryptomonnaies",
    "Every day, people exchange one digital coin for another. Pooled funds help provide liquidity for those swaps and earn a small share of trading fees.": "Chaque jour, des personnes échangent une monnaie numérique contre une autre. Les fonds regroupés apportent de la liquidité à ces échanges et perçoivent une petite part des frais de transaction.",
    "3. Rewards From Supporting Networks": "3. Récompenses pour le soutien aux réseaux",
    "Some blockchains reward holders who lock coins to help keep the network active and secure—similar to earning steady rewards on locked balances.": "Certaines blockchains récompensent les détenteurs qui bloquent des monnaies pour maintenir le réseau actif et sécurisé, comme des récompenses régulières sur des soldes immobilisés.",
    "4. Reserve & Risk Control": "4. Réserve et contrôle des risques",
    "Funds are spread across pools rather than placed in a single spot, with a reserve kept to support smooth daily profit tracking and scheduled withdrawals.": "Les fonds sont répartis entre plusieurs pools plutôt que concentrés en un seul endroit, avec une réserve pour faciliter le suivi quotidien des gains et les retraits programmés.",
    "Start investing globally from $100 across Standard, Pro, or VIP plans.": "Investissez dans le monde entier à partir de 100 $ avec les plans Standard, Pro ou VIP.",
    "Enter your country": "Saisissez votre pays",
    "Referral Code (optional)": "Code de parrainage (facultatif)",
    "Enter referral code": "Saisissez le code de parrainage",
    "Withdrawal Password": "Mot de passe de retrait",
    "Choose a withdrawal password": "Choisissez un mot de passe de retrait",
    "I am 18 or older": "J’ai 18 ans ou plus",
    "Bonus Balance": "Solde des bonus",
    "$5 welcome · $3 referral. Unlocks after first deposit (or referral's deposit).": "Bonus de bienvenue de 5 $ · 3 $ par parrainage. Débloqué après le premier dépôt (ou celui de la personne parrainée).",
    "Referral Link": "Lien de parrainage",
    "Share your unique link. Earn a flat $3.00 bonus when a referred investor registers.": "Partagez votre lien unique. Recevez un bonus fixe de 3,00 $ lorsqu’un investisseur parrainé s’inscrit.",
    "Your referral code:": "Votre code de parrainage :",
    "Your referral link": "Votre lien de parrainage",
    "Copy Link": "Copier le lien",
    "Platform Receiving Wallet Address": "Adresse du portefeuille de réception de la plateforme",
    "Exact Crypto Amount to Send": "Montant exact de cryptomonnaie à envoyer",
    "Loading current USD rates...": "Chargement des taux USD actuels...",
    "Rate: 1 {symbol} = ${rate} USD. Send this exact amount to the wallet address above.": "Taux : 1 {symbol} = {rate} USD. Envoyez ce montant exact à l’adresse de portefeuille ci-dessus.",
    "A valid USD rate is not available for this network.": "Aucun taux USD valide n’est disponible pour ce réseau.",
    "Enter a deposit amount": "Saisissez un montant de dépôt",
    "Rate unavailable": "Taux indisponible",
    "Incorrect email or password": "Adresse e-mail ou mot de passe incorrect",
    "Unable to sign in. Please try again.": "Connexion impossible. Veuillez réessayer.",
    "Please fill in your name, email, country, and phone number.": "Veuillez renseigner votre nom, votre adresse e-mail, votre pays et votre numéro de téléphone.",
    "Enter a valid email address.": "Saisissez une adresse e-mail valide.",
    "Confirm that you are 18 or older to register.": "Confirmez que vous avez 18 ans ou plus pour vous inscrire.",
    "Password must be at least 6 characters.": "Le mot de passe doit comporter au moins 6 caractères.",
    "Withdrawal password updated.": "Mot de passe de retrait mis à jour.",
    "Minimum 8 characters": "8 caractères minimum",
    "Re-enter password": "Saisissez à nouveau le mot de passe",
    "Used to authorize withdrawals. You can change this later in your dashboard.": "Utilisé pour autoriser les retraits. Vous pourrez le modifier dans votre tableau de bord.",
    "Select a country to validate the matching dialing code.": "Sélectionnez un pays pour vérifier l’indicatif téléphonique correspondant.",
    "Expected format for {country}: {example}": "Format attendu pour {country} : {example}",
    "Matched {country}: {normalized}": "Correspond à {country} : {normalized}",
    "Choose a country first.": "Veuillez d’abord choisir un pays.",
    "Enter a valid international phone number.": "Saisissez un numéro de téléphone international valide.",
  },
  de: {
    "Join investors worldwide on": "Werden Sie Teil der weltweiten Anlegergemeinschaft bei",
    "Start from": "Starten Sie mit",
    across: "in",
    and: "und",
    "daily plans.": "Tagesplänen.",
    "Recent Activity": "Aktuelle Aktivitäten",
    "Live investor transactions — updated in real time.": "Live-Transaktionen von Anlegern — in Echtzeit aktualisiert.",
    "A simple breakdown of how deposited funds are put to work.": "Ein einfacher Überblick darüber, wie eingezahlte Gelder eingesetzt werden.",
    "1. Buying Low & Selling High Automatically": "1. Automatisch günstig kaufen und teuer verkaufen",
    "Just like buying goods where prices are cheaper and selling where prices are higher, our system watches crypto prices across exchanges and captures small price differences quickly.": "Wie beim günstigen Einkauf und teureren Verkauf beobachtet unser System Kryptokurse an verschiedenen Börsen und nutzt kleine Preisunterschiede schnell aus.",
    "2. Earning Fees From Crypto Swaps": "2. Gebühren durch Krypto-Tausch verdienen",
    "Every day, people exchange one digital coin for another. Pooled funds help provide liquidity for those swaps and earn a small share of trading fees.": "Jeden Tag tauschen Menschen digitale Coins. Gebündelte Mittel stellen dafür Liquidität bereit und erzielen einen kleinen Anteil der Handelsgebühren.",
    "3. Rewards From Supporting Networks": "3. Belohnungen für die Unterstützung von Netzwerken",
    "Some blockchains reward holders who lock coins to help keep the network active and secure—similar to earning steady rewards on locked balances.": "Einige Blockchains belohnen Anleger, die Coins sperren, um das Netzwerk aktiv und sicher zu halten – ähnlich wie regelmäßige Erträge auf gesperrte Guthaben.",
    "4. Reserve & Risk Control": "4. Reserve und Risikokontrolle",
    "Funds are spread across pools rather than placed in a single spot, with a reserve kept to support smooth daily profit tracking and scheduled withdrawals.": "Die Mittel werden auf mehrere Pools verteilt statt an einem Ort gebündelt. Eine Reserve unterstützt die tägliche Gewinnübersicht und planmäßige Auszahlungen.",
    "Start investing globally from $100 across Standard, Pro, or VIP plans.": "Investieren Sie weltweit ab 100 $ mit den Standard-, Pro- oder VIP-Plänen.",
    "Enter your country": "Land eingeben",
    "Referral Code (optional)": "Empfehlungscode (optional)",
    "Enter referral code": "Empfehlungscode eingeben",
    "Withdrawal Password": "Auszahlungspasswort",
    "Choose a withdrawal password": "Auszahlungspasswort festlegen",
    "I am 18 or older": "Ich bin mindestens 18 Jahre alt",
    "Bonus Balance": "Bonusguthaben",
    "$5 welcome · $3 referral. Unlocks after first deposit (or referral's deposit).": "5 $ Willkommensbonus · 3 $ Empfehlungsbonus. Wird nach der ersten Einzahlung (oder der Einzahlung der geworbenen Person) freigeschaltet.",
    "Referral Link": "Empfehlungslink",
    "Share your unique link. Earn a flat $3.00 bonus when a referred investor registers.": "Teilen Sie Ihren persönlichen Link. Für die Registrierung eines geworbenen Anlegers erhalten Sie einen Bonus von 3,00 $.",
    "Your referral code:": "Ihr Empfehlungscode:",
    "Your referral link": "Ihr Empfehlungslink",
    "Copy Link": "Link kopieren",
    "Platform Receiving Wallet Address": "Empfänger-Wallet-Adresse der Plattform",
    "Exact Crypto Amount to Send": "Zu sendender genauer Kryptobetrag",
    "Loading current USD rates...": "Aktuelle USD-Kurse werden geladen...",
    "Rate: 1 {symbol} = ${rate} USD. Send this exact amount to the wallet address above.": "Kurs: 1 {symbol} = ${rate} USD. Senden Sie genau diesen Betrag an die oben angezeigte Wallet-Adresse.",
    "A valid USD rate is not available for this network.": "Für dieses Netzwerk ist kein gültiger USD-Kurs verfügbar.",
    "Enter a deposit amount": "Einzahlungsbetrag eingeben",
    "Rate unavailable": "Kurs nicht verfügbar",
    "Incorrect email or password": "E-Mail-Adresse oder Passwort ist falsch",
    "Unable to sign in. Please try again.": "Anmeldung nicht möglich. Bitte versuchen Sie es erneut.",
    "Please fill in your name, email, country, and phone number.": "Bitte geben Sie Ihren Namen, Ihre E-Mail-Adresse, Ihr Land und Ihre Telefonnummer ein.",
    "Enter a valid email address.": "Bitte geben Sie eine gültige E-Mail-Adresse ein.",
    "Confirm that you are 18 or older to register.": "Bestätigen Sie, dass Sie mindestens 18 Jahre alt sind.",
    "Password must be at least 6 characters.": "Das Passwort muss mindestens 6 Zeichen lang sein.",
    "Withdrawal password updated.": "Auszahlungspasswort aktualisiert.",
    "Minimum 8 characters": "Mindestens 8 Zeichen",
    "Re-enter password": "Passwort erneut eingeben",
    "Used to authorize withdrawals. You can change this later in your dashboard.": "Wird zur Autorisierung von Auszahlungen verwendet. Du kannst es später im Dashboard ändern.",
    "Select a country to validate the matching dialing code.": "Wähle ein Land aus, um die passende Vorwahl zu prüfen.",
    "Expected format for {country}: {example}": "Erwartetes Format für {country}: {example}",
    "Matched {country}: {normalized}": "Entspricht {country}: {normalized}",
    "Choose a country first.": "Wähle zuerst ein Land aus.",
    "Enter a valid international phone number.": "Gib eine gültige internationale Telefonnummer ein.",
  },
  pl: {
    "Join investors worldwide on": "Dołącz do inwestorów z całego świata w",
    "Start from": "Zacznij od",
    across: "w planach",
    and: "i",
    "daily plans.": "dziennych.",
    "Recent Activity": "Ostatnia aktywność",
    "Live investor transactions — updated in real time.": "Transakcje inwestorów na żywo — aktualizowane w czasie rzeczywistym.",
    "A simple breakdown of how deposited funds are put to work.": "Proste wyjaśnienie, jak wykorzystywane są wpłacone środki.",
    "1. Buying Low & Selling High Automatically": "1. Automatyczny zakup taniej i sprzedaż drożej",
    "Just like buying goods where prices are cheaper and selling where prices are higher, our system watches crypto prices across exchanges and captures small price differences quickly.": "Podobnie jak przy kupowaniu taniej i sprzedawaniu drożej, nasz system śledzi ceny kryptowalut na giełdach i szybko wykorzystuje niewielkie różnice cenowe.",
    "2. Earning Fees From Crypto Swaps": "2. Zarabianie na opłatach za wymianę kryptowalut",
    "Every day, people exchange one digital coin for another. Pooled funds help provide liquidity for those swaps and earn a small share of trading fees.": "Każdego dnia użytkownicy wymieniają jedną cyfrową walutę na inną. Połączone środki zapewniają płynność tych transakcji i przynoszą niewielką część opłat.",
    "3. Rewards From Supporting Networks": "3. Nagrody za wspieranie sieci",
    "Some blockchains reward holders who lock coins to help keep the network active and secure—similar to earning steady rewards on locked balances.": "Niektóre blockchainy nagradzają osoby blokujące monety, aby wspierać aktywność i bezpieczeństwo sieci — podobnie jak regularne nagrody za zablokowane środki.",
    "4. Reserve & Risk Control": "4. Rezerwa i kontrola ryzyka",
    "Funds are spread across pools rather than placed in a single spot, with a reserve kept to support smooth daily profit tracking and scheduled withdrawals.": "Środki są rozdzielane między pule zamiast lokowania ich w jednym miejscu. Rezerwa wspiera codzienne śledzenie zysków i zaplanowane wypłaty.",
    "Start investing globally from $100 across Standard, Pro, or VIP plans.": "Zacznij inwestować na całym świecie od $100 w planach Standard, Pro lub VIP.",
    "Enter your country": "Wpisz swój kraj",
    "Bonus Balance": "Saldo bonusowe",
    "$5 welcome · $3 referral. Unlocks after first deposit (or referral's deposit).": "Bonus powitalny $5 · $3 za polecenie. Odblokowanie po pierwszej wpłacie (lub wpłacie poleconej osoby).",
    "Referral Link": "Link polecający",
    "Share your unique link. Earn a flat $3.00 bonus when a referred investor registers.": "Udostępnij swój unikalny link. Otrzymaj stały bonus $3.00, gdy polecony inwestor się zarejestruje.",
    "Your referral code:": "Twój kod polecający:",
    "Your referral link": "Twój link polecający",
    "Copy Link": "Kopiuj link",
    "Platform Receiving Wallet Address": "Adres portfela odbiorczego platformy",
    "Exact Crypto Amount to Send": "Dokładna kwota kryptowaluty do wysłania",
    "Loading current USD rates...": "Ładowanie aktualnych kursów USD...",
    "Rate: 1 {symbol} = ${rate} USD. Send this exact amount to the wallet address above.": "Kurs: 1 {symbol} = ${rate} USD. Wyślij dokładnie tę kwotę na powyższy adres portfela.",
    "A valid USD rate is not available for this network.": "Dla tej sieci nie jest dostępny prawidłowy kurs USD.",
    "Enter a deposit amount": "Wpisz kwotę wpłaty",
    "Rate unavailable": "Kurs niedostępny",
    "I am 18 or older": "Mam ukończone 18 lat",
    "Withdrawal Password": "Hasło wypłat",
    "Referral Code (optional)": "Kod polecający (opcjonalnie)",
    "Incorrect email or password": "Nieprawidłowy adres e-mail lub hasło",
    "Please fill in your name, email, country, and phone number.": "Wypełnij imię i nazwisko, adres e-mail, kraj oraz numer telefonu.",
    "Enter a valid email address.": "Wpisz prawidłowy adres e-mail.",
    "Confirm that you are 18 or older to register.": "Potwierdź, że masz co najmniej 18 lat.",
    "Password must be at least 6 characters.": "Hasło musi mieć co najmniej 6 znaków.",
    "Withdrawal password updated.": "Hasło wypłat zostało zaktualizowane.",
    "Minimum 8 characters": "Co najmniej 8 znaków",
    "Re-enter password": "Wpisz ponownie hasło",
    "Used to authorize withdrawals. You can change this later in your dashboard.": "Służy do autoryzacji wypłat. Możesz je później zmienić w panelu.",
    "Select a country to validate the matching dialing code.": "Wybierz kraj, aby sprawdzić odpowiedni numer kierunkowy.",
    "Expected format for {country}: {example}": "Oczekiwany format dla kraju {country}: {example}",
    "Matched {country}: {normalized}": "Pasuje do kraju {country}: {normalized}",
    "Choose a country first.": "Najpierw wybierz kraj.",
    "Enter a valid international phone number.": "Wpisz prawidłowy międzynarodowy numer telefonu.",
  },
  uk: {
    "Join investors worldwide on": "Приєднуйтеся до інвесторів з усього світу на платформі",
    "Start from": "Почніть із",
    across: "у планах",
    and: "і",
    "daily plans.": "із щоденним доходом.",
    "Recent Activity": "Останні операції",
    "Live investor transactions — updated in real time.": "Транзакції інвесторів наживо — оновлюються в реальному часі.",
    "A simple breakdown of how deposited funds are put to work.": "Просте пояснення того, як використовуються внесені кошти.",
    "1. Buying Low & Selling High Automatically": "1. Автоматична купівля за нижчою ціною та продаж за вищою",
    "Just like buying goods where prices are cheaper and selling where prices are higher, our system watches crypto prices across exchanges and captures small price differences quickly.": "Як і під час купівлі товарів дешевше та продажу дорожче, наша система стежить за курсами криптовалют на біржах і швидко використовує невеликі різниці цін.",
    "2. Earning Fees From Crypto Swaps": "2. Заробіток на комісіях за обмін криптовалют",
    "Every day, people exchange one digital coin for another. Pooled funds help provide liquidity for those swaps and earn a small share of trading fees.": "Щодня люди обмінюють одну цифрову монету на іншу. Об’єднані кошти забезпечують ліквідність таких обмінів і приносять частину торгових комісій.",
    "3. Rewards From Supporting Networks": "3. Винагороди за підтримку мереж",
    "Some blockchains reward holders who lock coins to help keep the network active and secure—similar to earning steady rewards on locked balances.": "Деякі блокчейни винагороджують власників, які блокують монети для підтримки активності й безпеки мережі, подібно до регулярних винагород за заблокований баланс.",
    "4. Reserve & Risk Control": "4. Резерв і контроль ризиків",
    "Funds are spread across pools rather than placed in a single spot, with a reserve kept to support smooth daily profit tracking and scheduled withdrawals.": "Кошти розподіляються між кількома пулами, а не зберігаються в одному місці. Резерв допомагає відстежувати щоденний прибуток і планувати виведення.",
    "Start investing globally from $100 across Standard, Pro, or VIP plans.": "Інвестуйте по всьому світу від $100 у планах Standard, Pro або VIP.",
    "Enter your country": "Введіть країну",
    "Bonus Balance": "Бонусний баланс",
    "$5 welcome · $3 referral. Unlocks after first deposit (or referral's deposit).": "Вітальний бонус $5 · $3 за запрошення. Розблоковується після першого депозиту (або депозиту запрошеного).",
    "Referral Link": "Реферальне посилання",
    "Share your unique link. Earn a flat $3.00 bonus when a referred investor registers.": "Поділіться унікальним посиланням. Отримайте бонус $3.00, коли запрошений інвестор зареєструється.",
    "Your referral code:": "Ваш реферальний код:",
    "Your referral link": "Ваше реферальне посилання",
    "Copy Link": "Копіювати посилання",
    "Platform Receiving Wallet Address": "Адреса гаманця платформи для отримання",
    "Exact Crypto Amount to Send": "Точна сума криптовалюти для надсилання",
    "Loading current USD rates...": "Завантаження поточних курсів USD...",
    "Rate: 1 {symbol} = ${rate} USD. Send this exact amount to the wallet address above.": "Курс: 1 {symbol} = ${rate} USD. Надішліть точну суму на адресу гаманця вище.",
    "A valid USD rate is not available for this network.": "Для цієї мережі немає дійсного курсу USD.",
    "Enter a deposit amount": "Введіть суму депозиту",
    "Rate unavailable": "Курс недоступний",
    "I am 18 or older": "Мені виповнилося 18 років",
    "Withdrawal Password": "Пароль для виведення коштів",
    "Referral Code (optional)": "Реферальний код (необов’язково)",
    "Incorrect email or password": "Неправильна електронна пошта або пароль",
    "Please fill in your name, email, country, and phone number.": "Введіть ім’я, електронну пошту, країну та номер телефону.",
    "Enter a valid email address.": "Введіть дійсну адресу електронної пошти.",
    "Confirm that you are 18 or older to register.": "Підтвердьте, що вам виповнилося 18 років.",
    "Password must be at least 6 characters.": "Пароль має містити щонайменше 6 символів.",
    "Withdrawal password updated.": "Пароль для виведення коштів оновлено.",
    "Minimum 8 characters": "Щонайменше 8 символів",
    "Re-enter password": "Введіть пароль ще раз",
    "Used to authorize withdrawals. You can change this later in your dashboard.": "Використовується для підтвердження виведення коштів. Його можна змінити в панелі керування.",
    "Select a country to validate the matching dialing code.": "Виберіть країну, щоб перевірити відповідний телефонний код.",
    "Expected format for {country}: {example}": "Очікуваний формат для країни {country}: {example}",
    "Matched {country}: {normalized}": "Відповідає країні {country}: {normalized}",
    "Choose a country first.": "Спочатку виберіть країну.",
    "Enter a valid international phone number.": "Введіть дійсний міжнародний номер телефону.",
  },
  ru: {
    "Join investors worldwide on": "Присоединяйтесь к инвесторам со всего мира на платформе",
    "Start from": "Начните с",
    across: "в планах",
    and: "и",
    "daily plans.": "с ежедневной доходностью.",
    "Recent Activity": "Последние операции",
    "Live investor transactions — updated in real time.": "Транзакции инвесторов в реальном времени — обновляются без задержки.",
    "A simple breakdown of how deposited funds are put to work.": "Краткое объяснение того, как используются внесённые средства.",
    "1. Buying Low & Selling High Automatically": "1. Автоматическая покупка по низкой цене и продажа по высокой",
    "Just like buying goods where prices are cheaper and selling where prices are higher, our system watches crypto prices across exchanges and captures small price differences quickly.": "Как при покупке товаров дешевле и продаже дороже, наша система отслеживает курсы криптовалют на биржах и быстро использует небольшие ценовые различия.",
    "2. Earning Fees From Crypto Swaps": "2. Доход от комиссий за обмен криптовалют",
    "Every day, people exchange one digital coin for another. Pooled funds help provide liquidity for those swaps and earn a small share of trading fees.": "Каждый день люди обменивают одну цифровую монету на другую. Объединённые средства обеспечивают ликвидность обменов и приносят часть торговых комиссий.",
    "3. Rewards From Supporting Networks": "3. Вознаграждения за поддержку сетей",
    "Some blockchains reward holders who lock coins to help keep the network active and secure—similar to earning steady rewards on locked balances.": "Некоторые блокчейны вознаграждают владельцев, блокирующих монеты для поддержки активности и безопасности сети, подобно регулярным выплатам на заблокированный баланс.",
    "4. Reserve & Risk Control": "4. Резерв и контроль рисков",
    "Funds are spread across pools rather than placed in a single spot, with a reserve kept to support smooth daily profit tracking and scheduled withdrawals.": "Средства распределяются между несколькими пулами, а не размещаются в одном месте. Резерв помогает вести ежедневный учёт прибыли и поддерживать плановые выводы.",
    "Start investing globally from $100 across Standard, Pro, or VIP plans.": "Начните инвестировать по всему миру от $100 в планах Standard, Pro или VIP.",
    "Enter your country": "Укажите страну",
    "Bonus Balance": "Бонусный баланс",
    "$5 welcome · $3 referral. Unlocks after first deposit (or referral's deposit).": "Приветственный бонус $5 · $3 за рекомендацию. Разблокируется после первого депозита (или депозита приглашённого).",
    "Referral Link": "Реферальная ссылка",
    "Share your unique link. Earn a flat $3.00 bonus when a referred investor registers.": "Поделитесь уникальной ссылкой. Получите бонус $3.00, когда приглашённый инвестор зарегистрируется.",
    "Your referral code:": "Ваш реферальный код:",
    "Your referral link": "Ваша реферальная ссылка",
    "Copy Link": "Скопировать ссылку",
    "Platform Receiving Wallet Address": "Адрес кошелька платформы для получения средств",
    "Exact Crypto Amount to Send": "Точная сумма криптовалюты для отправки",
    "Loading current USD rates...": "Загрузка текущих курсов USD...",
    "Rate: 1 {symbol} = ${rate} USD. Send this exact amount to the wallet address above.": "Курс: 1 {symbol} = ${rate} USD. Отправьте эту точную сумму на указанный выше адрес кошелька.",
    "A valid USD rate is not available for this network.": "Для этой сети нет действительного курса USD.",
    "Enter a deposit amount": "Введите сумму депозита",
    "Rate unavailable": "Курс недоступен",
    "I am 18 or older": "Мне исполнилось 18 лет",
    "Withdrawal Password": "Пароль для вывода средств",
    "Referral Code (optional)": "Реферальный код (необязательно)",
    "Incorrect email or password": "Неверный адрес электронной почты или пароль",
    "Please fill in your name, email, country, and phone number.": "Укажите имя, адрес электронной почты, страну и номер телефона.",
    "Enter a valid email address.": "Введите действительный адрес электронной почты.",
    "Confirm that you are 18 or older to register.": "Подтвердите, что вам исполнилось 18 лет.",
    "Password must be at least 6 characters.": "Пароль должен содержать не менее 6 символов.",
    "Withdrawal password updated.": "Пароль для вывода средств обновлён.",
    "Minimum 8 characters": "Не менее 8 символов",
    "Re-enter password": "Введите пароль ещё раз",
    "Used to authorize withdrawals. You can change this later in your dashboard.": "Используется для подтверждения вывода средств. Его можно изменить в личном кабинете.",
    "Select a country to validate the matching dialing code.": "Выберите страну, чтобы проверить соответствующий телефонный код.",
    "Expected format for {country}: {example}": "Ожидаемый формат для страны {country}: {example}",
    "Matched {country}: {normalized}": "Соответствует стране {country}: {normalized}",
    "Choose a country first.": "Сначала выберите страну.",
    "Enter a valid international phone number.": "Введите действительный международный номер телефона.",
  },
  it: {
    "Veltrix Capital — Global Crypto Investment Platform": "Veltrix Capital — Piattaforma globale di investimento crypto",
    "GLOBAL CRYPTO INVESTMENT PLATFORM • MIN. $100": "PIATTAFORMA GLOBALE DI INVESTIMENTO CRYPTO • MIN. $100",
    "Grow Your Digital Assets With Structured Daily Returns": "Fai crescere i tuoi asset digitali con rendimenti giornalieri strutturati",
    "Join investors worldwide on": "Unisciti agli investitori di tutto il mondo su",
    "Start from": "Inizia da",
    across: "nei piani",
    and: "e",
    "daily plans.": "con rendimenti giornalieri.",
    "Start Investing ($100 Min)": "Inizia a investire (minimo $100)",
    "Calculate Earnings": "Calcola i rendimenti",
    "Tier Snapshot": "Panoramica dei piani",
    "Profit Calculator": "Calcolatore dei rendimenti",
    "Enter any amount from $100 upwards to preview estimated returns.": "Inserisci un importo da $100 in su per visualizzare i rendimenti stimati.",
    "Minimum deposit is $100.": "Il deposito minimo è $100.",
    "Selected Plan": "Piano selezionato",
    "Daily Profit": "Rendimento giornaliero",
    "Weekly Profit (7d)": "Rendimento settimanale (7 gg)",
    "Monthly Profit (30d)": "Rendimento mensile (30 gg)",
    "Minimum investment is $100. Calculating from $100.": "L’investimento minimo è $100. Calcolo a partire da $100.",
    "Lock: {days} days from approval": "Blocco: {days} giorni dall’approvazione",
    "Investment Plans": "Piani di investimento",
    "30-Day Lock": "Blocco di 30 giorni",
    "Withdrawal unlocks after:": "Il prelievo si sblocca dopo:",
    "30 full days from approval": "30 giorni completi dall’approvazione",
    "Standard Plan": "Piano Standard",
    "Pro Plan": "Piano Pro",
    "VIP Plan": "Piano VIP",
    "Deposit:": "Deposito:",
    "Minimum deposit:": "Deposito minimo:",
    "Global crypto support": "Supporto crypto globale",
    "Priority deposit & payout review": "Revisione prioritaria di depositi e pagamenti",
    "Admin-reviewed withdrawal requests": "Richieste di prelievo esaminate dall’amministratore",
    "Choose Standard": "Scegli Standard",
    "Choose Pro": "Scegli Pro",
    "Choose VIP": "Scegli VIP",
    "Recent Activity": "Attività recenti",
    "Live investor transactions — updated in real time.": "Transazioni degli investitori in diretta — aggiornate in tempo reale.",
    "Loading live activity…": "Caricamento delle attività in tempo reale…",
    "Just now": "Proprio ora",
    "{minutes} mins ago": "{minutes} min fa",
    "How Your Money Makes Profit": "Come i tuoi soldi generano profitti",
    "A simple breakdown of how deposited funds are put to work.": "Una spiegazione semplice di come vengono utilizzati i fondi depositati.",
    "1. Buying Low & Selling High Automatically": "1. Acquisto automatico a basso prezzo e vendita a prezzo più alto",
    "Just like buying goods where prices are cheaper and selling where prices are higher, our system watches crypto prices across exchanges and captures small price differences quickly.": "Come quando si acquistano beni a un prezzo più basso per rivenderli a un prezzo più alto, il nostro sistema monitora i prezzi crypto su diverse piattaforme e sfrutta rapidamente le piccole differenze di prezzo.",
    "2. Earning Fees From Crypto Swaps": "2. Guadagni dalle commissioni sugli scambi crypto",
    "Every day, people exchange one digital coin for another. Pooled funds help provide liquidity for those swaps and earn a small share of trading fees.": "Ogni giorno le persone scambiano una valuta digitale con un’altra. I fondi aggregati forniscono liquidità per questi scambi e ricevono una piccola quota delle commissioni.",
    "3. Rewards From Supporting Networks": "3. Ricompense per il supporto alle reti",
    "Some blockchains reward holders who lock coins to help keep the network active and secure—similar to earning steady rewards on locked balances.": "Alcune blockchain premiano chi blocca le proprie monete per mantenere la rete attiva e sicura, in modo simile alle ricompense periodiche sui saldi bloccati.",
    "4. Reserve & Risk Control": "4. Riserva e controllo del rischio",
    "Funds are spread across pools rather than placed in a single spot, with a reserve kept to support smooth daily profit tracking and scheduled withdrawals.": "I fondi sono distribuiti in più pool anziché concentrati in un unico punto; una riserva aiuta a monitorare i profitti giornalieri e a gestire i prelievi programmati.",
    "Admin Portal": "Portale amministratore",
    "Global digital asset investment services with structured participation and transparent reporting.": "Servizi globali di investimento in asset digitali, con partecipazione strutturata e rendicontazione trasparente.",
    "Platform": "Piattaforma",
    "Investment plans": "Piani di investimento",
    "Profit calculator": "Calcolatore dei rendimenti",
    "How it works": "Come funziona",
    "Account": "Area personale",
    "Sign in": "Accedi",
    "Create account": "Crea account",
    "Dashboard": "Pannello",
    "Legal & Security": "Note legali e sicurezza",
    "Legal and security": "Note legali e sicurezza",
    "Terms & privacy": "Termini e privacy",
    "Security commitment": "Impegno per la sicurezza",
    "Contact support": "Contatta l’assistenza",
    "All rights reserved.": "Tutti i diritti riservati.",
    "Encrypted sessions.": "Sessioni crittografate.",
    "never requests your password or withdrawal PIN.": "non richiede mai la password o il PIN di prelievo.",
    "Quick actions": "Azioni rapide",
    "Loading": "Caricamento",
    "Opening...": "Apertura...",
  },
  pt: {
    "Join investors worldwide on": "Junte-se a investidores de todo o mundo na",
    "Start from": "Comece com",
    across: "nos planos",
    and: "e",
    "daily plans.": "diários.",
    "Recent Activity": "Atividade recente",
    "Live investor transactions — updated in real time.": "Transações de investidores ao vivo — atualizadas em tempo real.",
    "A simple breakdown of how deposited funds are put to work.": "Uma explicação simples de como os fundos depositados são utilizados.",
    "1. Buying Low & Selling High Automatically": "1. Comprar em baixa e vender em alta automaticamente",
    "Just like buying goods where prices are cheaper and selling where prices are higher, our system watches crypto prices across exchanges and captures small price differences quickly.": "Assim como comprar produtos por menos e vendê-los por mais, nosso sistema acompanha os preços de criptoativos em várias corretoras e aproveita rapidamente pequenas diferenças.",
    "2. Earning Fees From Crypto Swaps": "2. Ganhar taxas com trocas de criptoativos",
    "Every day, people exchange one digital coin for another. Pooled funds help provide liquidity for those swaps and earn a small share of trading fees.": "Todos os dias, pessoas trocam uma moeda digital por outra. Os fundos agrupados fornecem liquidez para essas trocas e recebem uma pequena parte das taxas de negociação.",
    "3. Rewards From Supporting Networks": "3. Recompensas por apoiar redes",
    "Some blockchains reward holders who lock coins to help keep the network active and secure—similar to earning steady rewards on locked balances.": "Algumas blockchains recompensam quem bloqueia moedas para manter a rede ativa e segura — como receber recompensas regulares sobre saldos bloqueados.",
    "4. Reserve & Risk Control": "4. Reserva e controle de risco",
    "Funds are spread across pools rather than placed in a single spot, with a reserve kept to support smooth daily profit tracking and scheduled withdrawals.": "Os fundos são distribuídos por vários pools, em vez de concentrados em um só lugar, e uma reserva é mantida para apoiar o acompanhamento diário dos lucros e os saques programados.",
    "Start investing globally from $100 across Standard, Pro, or VIP plans.": "Comece a investir globalmente a partir de $100 nos planos Standard, Pro ou VIP.",
    "Enter your country": "Digite seu país",
    "Referral Code (optional)": "Código de indicação (opcional)",
    "Enter referral code": "Digite o código de indicação",
    "Withdrawal Password": "Senha de saque",
    "Choose a withdrawal password": "Escolha uma senha de saque",
    "I am 18 or older": "Tenho 18 anos ou mais",
    "Bonus Balance": "Saldo de bônus",
    "$5 welcome · $3 referral. Unlocks after first deposit (or referral's deposit).": "Bônus de boas-vindas de $5 · $3 por indicação. Desbloqueia após o primeiro depósito (ou o depósito da pessoa indicada).",
    "Referral Link": "Link de indicação",
    "Share your unique link. Earn a flat $3.00 bonus when a referred investor registers.": "Compartilhe seu link exclusivo. Ganhe um bônus fixo de $3.00 quando um investidor indicado se cadastrar.",
    "Your referral code:": "Seu código de indicação:",
    "Your referral link": "Seu link de indicação",
    "Copy Link": "Copiar link",
    "Platform Receiving Wallet Address": "Endereço da carteira de recebimento da plataforma",
    "Exact Crypto Amount to Send": "Quantidade exata de cripto para enviar",
    "Loading current USD rates...": "Carregando cotações atuais do USD...",
    "Rate: 1 {symbol} = ${rate} USD. Send this exact amount to the wallet address above.": "Cotação: 1 {symbol} = ${rate} USD. Envie este valor exato para o endereço da carteira acima.",
    "A valid USD rate is not available for this network.": "Não há uma cotação USD válida disponível para esta rede.",
    "Enter a deposit amount": "Insira um valor de depósito",
    "Rate unavailable": "Cotação indisponível",
    "Incorrect email or password": "E-mail ou senha incorretos",
    "Unable to sign in. Please try again.": "Não foi possível entrar. Tente novamente.",
    "Please fill in your name, email, country, and phone number.": "Preencha seu nome, e-mail, país e número de telefone.",
    "Enter a valid email address.": "Insira um endereço de e-mail válido.",
    "Confirm that you are 18 or older to register.": "Confirme que você tem 18 anos ou mais para se cadastrar.",
    "Password must be at least 6 characters.": "A senha deve ter pelo menos 6 caracteres.",
    "Withdrawal password updated.": "Senha de saque atualizada.",
    "Minimum 8 characters": "Mínimo de 8 caracteres",
    "Re-enter password": "Digite a senha novamente",
    "Used to authorize withdrawals. You can change this later in your dashboard.": "Usada para autorizar saques. Você pode alterá-la depois no seu painel.",
    "Select a country to validate the matching dialing code.": "Selecione um país para validar o código de discagem correspondente.",
    "Expected format for {country}: {example}": "Formato esperado para {country}: {example}",
    "Matched {country}: {normalized}": "Corresponde a {country}: {normalized}",
    "Choose a country first.": "Escolha um país primeiro.",
    "Enter a valid international phone number.": "Digite um número de telefone internacional válido.",
  },
};
Object.entries(requestedPageTranslations).forEach(([language, phrases]) => {
  Object.assign(translations[language], phrases);
});

const localizedAuthRules = {
  en: {
    "Minimum 6 characters": "Minimum 6 characters",
    "Enter 4 characters/digits": "Enter 4 characters/digits",
    "Must be exactly 4 characters/digits.": "Must be exactly 4 characters/digits.",
    "Must be exactly 4 characters/digits. Used to authorize withdrawals; you can change this later in your dashboard.": "Must be exactly 4 characters/digits. Used to authorize withdrawals; you can change this later in your dashboard.",
    "Password must be at least 6 characters.": "Password must be at least 6 characters.",
    "Withdrawal password must be exactly 4 characters/digits.": "Withdrawal password must be exactly 4 characters/digits.",
    "Name, valid email, phone number, and at least 6-character password are required.": "Name, valid email, phone number, and at least 6-character password are required.",
    "Already have an account? Sign in": "Already have an account? Sign in",
    "Don't have an account? Create account": "Don't have an account? Create account",
  },
  es: {
    "Minimum 6 characters": "Mínimo 6 caracteres",
    "Enter 4 characters/digits": "Introduce 4 caracteres/dígitos",
    "Must be exactly 4 characters/digits.": "Debe tener exactamente 4 caracteres/dígitos.",
    "Must be exactly 4 characters/digits. Used to authorize withdrawals; you can change this later in your dashboard.": "Debe tener exactamente 4 caracteres/dígitos. Se usa para autorizar retiros; puedes cambiarla más adelante en tu panel.",
    "Password must be at least 6 characters.": "La contraseña debe tener al menos 6 caracteres.",
    "Withdrawal password must be exactly 4 characters/digits.": "La contraseña de retiro debe tener exactamente 4 caracteres/dígitos.",
    "Name, valid email, phone number, and at least 6-character password are required.": "Se requieren nombre, correo válido, teléfono y una contraseña de al menos 6 caracteres.",
    "Already have an account? Sign in": "¿Ya tienes una cuenta? Inicia sesión",
    "Don't have an account? Create account": "¿No tienes una cuenta? Crea una",
  },
  fr: {
    "Minimum 6 characters": "6 caractères minimum",
    "Enter 4 characters/digits": "Saisissez 4 caractères/chiffres",
    "Must be exactly 4 characters/digits.": "Doit contenir exactement 4 caractères/chiffres.",
    "Must be exactly 4 characters/digits. Used to authorize withdrawals; you can change this later in your dashboard.": "Doit contenir exactement 4 caractères/chiffres. Ce code autorise les retraits et peut être modifié dans votre tableau de bord.",
    "Password must be at least 6 characters.": "Le mot de passe doit comporter au moins 6 caractères.",
    "Withdrawal password must be exactly 4 characters/digits.": "Le mot de passe de retrait doit comporter exactement 4 caractères/chiffres.",
    "Name, valid email, phone number, and at least 6-character password are required.": "Le nom, une adresse e-mail valide, un numéro de téléphone et un mot de passe d’au moins 6 caractères sont requis.",
    "Already have an account? Sign in": "Vous avez déjà un compte ? Connectez-vous",
    "Don't have an account? Create account": "Vous n’avez pas de compte ? Créez-en un",
  },
  de: {
    "Minimum 6 characters": "Mindestens 6 Zeichen",
    "Enter 4 characters/digits": "4 Zeichen/Ziffern eingeben",
    "Must be exactly 4 characters/digits.": "Muss genau 4 Zeichen/Ziffern enthalten.",
    "Must be exactly 4 characters/digits. Used to authorize withdrawals; you can change this later in your dashboard.": "Muss genau 4 Zeichen/Ziffern enthalten. Damit werden Auszahlungen autorisiert; Sie können es später im Dashboard ändern.",
    "Password must be at least 6 characters.": "Das Passwort muss mindestens 6 Zeichen lang sein.",
    "Withdrawal password must be exactly 4 characters/digits.": "Das Auszahlungspasswort muss genau 4 Zeichen/Ziffern enthalten.",
    "Name, valid email, phone number, and at least 6-character password are required.": "Name, gültige E-Mail-Adresse, Telefonnummer und ein Passwort mit mindestens 6 Zeichen sind erforderlich.",
    "Already have an account? Sign in": "Sie haben bereits ein Konto? Anmelden",
    "Don't have an account? Create account": "Sie haben noch kein Konto? Konto erstellen",
  },
  pt: {
    "Minimum 6 characters": "Mínimo de 6 caracteres",
    "Enter 4 characters/digits": "Digite 4 caracteres/dígitos",
    "Must be exactly 4 characters/digits.": "Deve ter exatamente 4 caracteres/dígitos.",
    "Must be exactly 4 characters/digits. Used to authorize withdrawals; you can change this later in your dashboard.": "Deve ter exatamente 4 caracteres/dígitos. É usada para autorizar saques e pode ser alterada depois no painel.",
    "Password must be at least 6 characters.": "A senha deve ter pelo menos 6 caracteres.",
    "Withdrawal password must be exactly 4 characters/digits.": "A senha de saque deve ter exatamente 4 caracteres/dígitos.",
    "Name, valid email, phone number, and at least 6-character password are required.": "Nome, e-mail válido, telefone e uma senha com pelo menos 6 caracteres são obrigatórios.",
    "Already have an account? Sign in": "Já tem uma conta? Entre",
    "Don't have an account? Create account": "Não tem uma conta? Crie uma",
  },
  it: {
    "Minimum 6 characters": "Minimo 6 caratteri",
    "Enter 4 characters/digits": "Inserisci 4 caratteri/cifre",
    "Must be exactly 4 characters/digits.": "Deve contenere esattamente 4 caratteri/cifre.",
    "Must be exactly 4 characters/digits. Used to authorize withdrawals; you can change this later in your dashboard.": "Deve contenere esattamente 4 caratteri/cifre. Serve ad autorizzare i prelievi e potrai modificarla dalla dashboard.",
    "Password must be at least 6 characters.": "La password deve contenere almeno 6 caratteri.",
    "Withdrawal password must be exactly 4 characters/digits.": "La password di prelievo deve contenere esattamente 4 caratteri/cifre.",
    "Name, valid email, phone number, and at least 6-character password are required.": "Sono richiesti nome, e-mail valida, numero di telefono e una password di almeno 6 caratteri.",
    "Already have an account? Sign in": "Hai già un account? Accedi",
    "Don't have an account? Create account": "Non hai un account? Crealo",
  },
  nl: {
    "Minimum 6 characters": "Minimaal 6 tekens",
    "Enter 4 characters/digits": "Voer 4 tekens/cijfers in",
    "Must be exactly 4 characters/digits.": "Moet precies 4 tekens/cijfers bevatten.",
    "Must be exactly 4 characters/digits. Used to authorize withdrawals; you can change this later in your dashboard.": "Moet precies 4 tekens/cijfers bevatten. Hiermee autoriseer je opnames; je kunt dit later in je dashboard wijzigen.",
    "Password must be at least 6 characters.": "Het wachtwoord moet minstens 6 tekens bevatten.",
    "Withdrawal password must be exactly 4 characters/digits.": "Het opnamewachtwoord moet precies 4 tekens/cijfers bevatten.",
    "Name, valid email, phone number, and at least 6-character password are required.": "Naam, geldig e-mailadres, telefoonnummer en een wachtwoord van minstens 6 tekens zijn vereist.",
    "Already have an account? Sign in": "Heb je al een account? Log in",
    "Don't have an account? Create account": "Heb je nog geen account? Maak een account aan",
  },
  pl: {
    "Minimum 6 characters": "Co najmniej 6 znaków",
    "Enter 4 characters/digits": "Wpisz 4 znaki/cyfry",
    "Must be exactly 4 characters/digits.": "Musi zawierać dokładnie 4 znaki/cyfry.",
    "Must be exactly 4 characters/digits. Used to authorize withdrawals; you can change this later in your dashboard.": "Musi zawierać dokładnie 4 znaki/cyfry. Służy do autoryzacji wypłat; możesz ją później zmienić w panelu.",
    "Password must be at least 6 characters.": "Hasło musi mieć co najmniej 6 znaków.",
    "Withdrawal password must be exactly 4 characters/digits.": "Hasło wypłat musi zawierać dokładnie 4 znaki/cyfry.",
    "Name, valid email, phone number, and at least 6-character password are required.": "Wymagane są imię i nazwisko, prawidłowy e-mail, numer telefonu oraz hasło o długości co najmniej 6 znaków.",
    "Already have an account? Sign in": "Masz już konto? Zaloguj się",
    "Don't have an account? Create account": "Nie masz konta? Utwórz je",
  },
  uk: {
    "Minimum 6 characters": "Щонайменше 6 символів",
    "Enter 4 characters/digits": "Введіть 4 символи/цифри",
    "Must be exactly 4 characters/digits.": "Має містити рівно 4 символи/цифри.",
    "Must be exactly 4 characters/digits. Used to authorize withdrawals; you can change this later in your dashboard.": "Має містити рівно 4 символи/цифри. Використовується для підтвердження виведення коштів; змінити можна в панелі керування.",
    "Password must be at least 6 characters.": "Пароль має містити щонайменше 6 символів.",
    "Withdrawal password must be exactly 4 characters/digits.": "Пароль для виведення коштів має містити рівно 4 символи/цифри.",
    "Name, valid email, phone number, and at least 6-character password are required.": "Потрібні ім’я, дійсна електронна пошта, номер телефону та пароль щонайменше з 6 символів.",
    "Already have an account? Sign in": "Уже маєте обліковий запис? Увійдіть",
    "Don't have an account? Create account": "Ще не маєте облікового запису? Створіть його",
  },
  ru: {
    "Minimum 6 characters": "Не менее 6 символов",
    "Enter 4 characters/digits": "Введите 4 символа/цифры",
    "Must be exactly 4 characters/digits.": "Должно содержать ровно 4 символа/цифры.",
    "Must be exactly 4 characters/digits. Used to authorize withdrawals; you can change this later in your dashboard.": "Должно содержать ровно 4 символа/цифры. Используется для подтверждения вывода средств; изменить можно в личном кабинете.",
    "Password must be at least 6 characters.": "Пароль должен содержать не менее 6 символов.",
    "Withdrawal password must be exactly 4 characters/digits.": "Пароль для вывода средств должен содержать ровно 4 символа/цифры.",
    "Name, valid email, phone number, and at least 6-character password are required.": "Укажите имя, действующий адрес электронной почты, номер телефона и пароль длиной не менее 6 символов.",
    "Already have an account? Sign in": "Уже есть аккаунт? Войдите",
    "Don't have an account? Create account": "Нет аккаунта? Создайте его",
  },
  tr: {
    "Minimum 6 characters": "En az 6 karakter",
    "Enter 4 characters/digits": "4 karakter/rakam girin",
    "Must be exactly 4 characters/digits.": "Tam olarak 4 karakter/rakam olmalıdır.",
    "Must be exactly 4 characters/digits. Used to authorize withdrawals; you can change this later in your dashboard.": "Tam olarak 4 karakter/rakam olmalıdır. Para çekme işlemlerini onaylamak için kullanılır; daha sonra panelinizden değiştirebilirsiniz.",
    "Password must be at least 6 characters.": "Parola en az 6 karakter olmalıdır.",
    "Withdrawal password must be exactly 4 characters/digits.": "Para çekme parolası tam olarak 4 karakter/rakam olmalıdır.",
    "Name, valid email, phone number, and at least 6-character password are required.": "Ad, geçerli e-posta, telefon numarası ve en az 6 karakterli parola gereklidir.",
    "Already have an account? Sign in": "Zaten hesabınız var mı? Giriş yapın",
    "Don't have an account? Create account": "Hesabınız yok mu? Hesap oluşturun",
  },
  ar: {
    "Minimum 6 characters": "6 أحرف على الأقل",
    "Enter 4 characters/digits": "أدخل 4 أحرف/أرقام",
    "Must be exactly 4 characters/digits.": "يجب أن تتكون من 4 أحرف/أرقام بالضبط.",
    "Must be exactly 4 characters/digits. Used to authorize withdrawals; you can change this later in your dashboard.": "يجب أن تتكون من 4 أحرف/أرقام بالضبط. تُستخدم لتأكيد السحب ويمكنك تغييرها لاحقًا من لوحة التحكم.",
    "Password must be at least 6 characters.": "يجب ألا تقل كلمة المرور عن 6 أحرف.",
    "Withdrawal password must be exactly 4 characters/digits.": "يجب أن تتكون كلمة مرور السحب من 4 أحرف/أرقام بالضبط.",
    "Name, valid email, phone number, and at least 6-character password are required.": "الاسم والبريد الإلكتروني الصحيح ورقم الهاتف وكلمة مرور من 6 أحرف على الأقل مطلوبة.",
    "Already have an account? Sign in": "لديك حساب بالفعل؟ سجّل الدخول",
    "Don't have an account? Create account": "ليس لديك حساب؟ أنشئ حسابًا",
  },
  hi: {
    "Minimum 6 characters": "कम से कम 6 अक्षर",
    "Enter 4 characters/digits": "4 अक्षर/अंक दर्ज करें",
    "Must be exactly 4 characters/digits.": "इसमें ठीक 4 अक्षर/अंक होने चाहिए।",
    "Must be exactly 4 characters/digits. Used to authorize withdrawals; you can change this later in your dashboard.": "इसमें ठीक 4 अक्षर/अंक होने चाहिए। इसका उपयोग निकासी की पुष्टि के लिए होता है; आप इसे बाद में डैशबोर्ड में बदल सकते हैं।",
    "Password must be at least 6 characters.": "पासवर्ड कम से कम 6 अक्षरों का होना चाहिए।",
    "Withdrawal password must be exactly 4 characters/digits.": "निकासी पासवर्ड ठीक 4 अक्षर/अंकों का होना चाहिए।",
    "Name, valid email, phone number, and at least 6-character password are required.": "नाम, मान्य ईमेल, फ़ोन नंबर और कम से कम 6 अक्षरों का पासवर्ड आवश्यक है।",
    "Already have an account? Sign in": "पहले से खाता है? साइन इन करें",
    "Don't have an account? Create account": "खाता नहीं है? खाता बनाएँ",
  },
  bn: {
    "Minimum 6 characters": "কমপক্ষে ৬টি অক্ষর",
    "Enter 4 characters/digits": "৪টি অক্ষর/সংখ্যা লিখুন",
    "Must be exactly 4 characters/digits.": "ঠিক ৪টি অক্ষর/সংখ্যা হতে হবে।",
    "Must be exactly 4 characters/digits. Used to authorize withdrawals; you can change this later in your dashboard.": "ঠিক ৪টি অক্ষর/সংখ্যা হতে হবে। এটি উত্তোলন অনুমোদনে ব্যবহৃত হয়; পরে ড্যাশবোর্ডে পরিবর্তন করতে পারবেন।",
    "Password must be at least 6 characters.": "পাসওয়ার্ডে কমপক্ষে ৬টি অক্ষর থাকতে হবে।",
    "Withdrawal password must be exactly 4 characters/digits.": "উত্তোলন পাসওয়ার্ডে ঠিক ৪টি অক্ষর/সংখ্যা থাকতে হবে।",
    "Name, valid email, phone number, and at least 6-character password are required.": "নাম, বৈধ ইমেইল, ফোন নম্বর এবং কমপক্ষে ৬ অক্ষরের পাসওয়ার্ড আবশ্যক।",
    "Already have an account? Sign in": "আগে থেকেই অ্যাকাউন্ট আছে? সাইন ইন করুন",
    "Don't have an account? Create account": "অ্যাকাউন্ট নেই? অ্যাকাউন্ট তৈরি করুন",
  },
  ur: {
    "Minimum 6 characters": "کم از کم 6 حروف",
    "Enter 4 characters/digits": "4 حروف/اعداد درج کریں",
    "Must be exactly 4 characters/digits.": "بالکل 4 حروف/اعداد ہونے چاہئیں۔",
    "Must be exactly 4 characters/digits. Used to authorize withdrawals; you can change this later in your dashboard.": "بالکل 4 حروف/اعداد ہونے چاہئیں۔ یہ رقم نکلوانے کی تصدیق کے لیے ہے؛ آپ اسے بعد میں ڈیش بورڈ میں بدل سکتے ہیں۔",
    "Password must be at least 6 characters.": "پاس ورڈ کم از کم 6 حروف کا ہونا چاہیے۔",
    "Withdrawal password must be exactly 4 characters/digits.": "رقم نکلوانے کا پاس ورڈ بالکل 4 حروف/اعداد کا ہونا چاہیے۔",
    "Name, valid email, phone number, and at least 6-character password are required.": "نام، درست ای میل، فون نمبر اور کم از کم 6 حروف کا پاس ورڈ درکار ہے۔",
    "Already have an account? Sign in": "پہلے سے اکاؤنٹ ہے؟ سائن اِن کریں",
    "Don't have an account? Create account": "اکاؤنٹ نہیں ہے؟ اکاؤنٹ بنائیں",
  },
  zh: {
    "Minimum 6 characters": "至少 6 个字符",
    "Enter 4 characters/digits": "输入 4 个字符/数字",
    "Must be exactly 4 characters/digits.": "必须正好包含 4 个字符/数字。",
    "Must be exactly 4 characters/digits. Used to authorize withdrawals; you can change this later in your dashboard.": "必须正好包含 4 个字符/数字。用于验证提现，之后可在控制面板中更改。",
    "Password must be at least 6 characters.": "密码至少需要 6 个字符。",
    "Withdrawal password must be exactly 4 characters/digits.": "提现密码必须正好包含 4 个字符/数字。",
    "Name, valid email, phone number, and at least 6-character password are required.": "请填写姓名、有效邮箱、电话号码和至少 6 个字符的密码。",
    "Already have an account? Sign in": "已有账户？登录",
    "Don't have an account? Create account": "没有账户？创建账户",
  },
  ja: {
    "Minimum 6 characters": "6文字以上",
    "Enter 4 characters/digits": "4文字/数字を入力",
    "Must be exactly 4 characters/digits.": "4文字/数字ちょうどで入力してください。",
    "Must be exactly 4 characters/digits. Used to authorize withdrawals; you can change this later in your dashboard.": "4文字/数字ちょうどで入力してください。出金の認証に使用し、後からダッシュボードで変更できます。",
    "Password must be at least 6 characters.": "パスワードは6文字以上で入力してください。",
    "Withdrawal password must be exactly 4 characters/digits.": "出金パスワードは4文字/数字ちょうどで入力してください。",
    "Name, valid email, phone number, and at least 6-character password are required.": "氏名、有効なメールアドレス、電話番号、6文字以上のパスワードを入力してください。",
    "Already have an account? Sign in": "アカウントをお持ちですか？サインイン",
    "Don't have an account? Create account": "アカウントをお持ちでないですか？アカウントを作成",
  },
  ko: {
    "Minimum 6 characters": "6자 이상",
    "Enter 4 characters/digits": "4자/숫자를 입력하세요",
    "Must be exactly 4 characters/digits.": "정확히 4자/숫자여야 합니다.",
    "Must be exactly 4 characters/digits. Used to authorize withdrawals; you can change this later in your dashboard.": "정확히 4자/숫자여야 합니다. 출금을 승인하는 데 사용되며 대시보드에서 변경할 수 있습니다.",
    "Password must be at least 6 characters.": "비밀번호는 6자 이상이어야 합니다.",
    "Withdrawal password must be exactly 4 characters/digits.": "출금 비밀번호는 정확히 4자/숫자여야 합니다.",
    "Name, valid email, phone number, and at least 6-character password are required.": "이름, 유효한 이메일, 전화번호, 6자 이상의 비밀번호를 입력해야 합니다.",
    "Already have an account? Sign in": "이미 계정이 있나요? 로그인",
    "Don't have an account? Create account": "계정이 없나요? 계정 만들기",
  },
  vi: {
    "Minimum 6 characters": "Tối thiểu 6 ký tự",
    "Enter 4 characters/digits": "Nhập 4 ký tự/chữ số",
    "Must be exactly 4 characters/digits.": "Phải có chính xác 4 ký tự/chữ số.",
    "Must be exactly 4 characters/digits. Used to authorize withdrawals; you can change this later in your dashboard.": "Phải có chính xác 4 ký tự/chữ số. Dùng để xác nhận rút tiền; bạn có thể đổi sau trong bảng điều khiển.",
    "Password must be at least 6 characters.": "Mật khẩu phải có ít nhất 6 ký tự.",
    "Withdrawal password must be exactly 4 characters/digits.": "Mật khẩu rút tiền phải có chính xác 4 ký tự/chữ số.",
    "Name, valid email, phone number, and at least 6-character password are required.": "Cần có họ tên, email hợp lệ, số điện thoại và mật khẩu dài ít nhất 6 ký tự.",
    "Already have an account? Sign in": "Đã có tài khoản? Đăng nhập",
    "Don't have an account? Create account": "Chưa có tài khoản? Tạo tài khoản",
  },
  th: {
    "Minimum 6 characters": "อย่างน้อย 6 ตัวอักษร",
    "Enter 4 characters/digits": "กรอก 4 ตัวอักษร/ตัวเลข",
    "Must be exactly 4 characters/digits.": "ต้องมี 4 ตัวอักษร/ตัวเลขพอดี",
    "Must be exactly 4 characters/digits. Used to authorize withdrawals; you can change this later in your dashboard.": "ต้องมี 4 ตัวอักษร/ตัวเลขพอดี ใช้ยืนยันการถอนเงินและเปลี่ยนได้ภายหลังในแดชบอร์ด",
    "Password must be at least 6 characters.": "รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร",
    "Withdrawal password must be exactly 4 characters/digits.": "รหัสผ่านถอนเงินต้องมี 4 ตัวอักษร/ตัวเลขพอดี",
    "Name, valid email, phone number, and at least 6-character password are required.": "ต้องระบุชื่อ อีเมลที่ถูกต้อง หมายเลขโทรศัพท์ และรหัสผ่านอย่างน้อย 6 ตัวอักษร",
    "Already have an account? Sign in": "มีบัญชีอยู่แล้ว? ลงชื่อเข้าใช้",
    "Don't have an account? Create account": "ยังไม่มีบัญชี? สร้างบัญชี",
  },
  id: {
    "Minimum 6 characters": "Minimal 6 karakter",
    "Enter 4 characters/digits": "Masukkan 4 karakter/angka",
    "Must be exactly 4 characters/digits.": "Harus tepat 4 karakter/angka.",
    "Must be exactly 4 characters/digits. Used to authorize withdrawals; you can change this later in your dashboard.": "Harus tepat 4 karakter/angka. Digunakan untuk mengotorisasi penarikan dan dapat diubah nanti di dasbor.",
    "Password must be at least 6 characters.": "Kata sandi harus terdiri dari minimal 6 karakter.",
    "Withdrawal password must be exactly 4 characters/digits.": "Kata sandi penarikan harus tepat 4 karakter/angka.",
    "Name, valid email, phone number, and at least 6-character password are required.": "Nama, email valid, nomor telepon, dan kata sandi minimal 6 karakter wajib diisi.",
    "Already have an account? Sign in": "Sudah punya akun? Masuk",
    "Don't have an account? Create account": "Belum punya akun? Buat akun",
  },
  ms: {
    "Minimum 6 characters": "Sekurang-kurangnya 6 aksara",
    "Enter 4 characters/digits": "Masukkan 4 aksara/digit",
    "Must be exactly 4 characters/digits.": "Mesti tepat 4 aksara/digit.",
    "Must be exactly 4 characters/digits. Used to authorize withdrawals; you can change this later in your dashboard.": "Mesti tepat 4 aksara/digit. Digunakan untuk mengesahkan pengeluaran dan boleh diubah kemudian dalam papan pemuka.",
    "Password must be at least 6 characters.": "Kata laluan mesti sekurang-kurangnya 6 aksara.",
    "Withdrawal password must be exactly 4 characters/digits.": "Kata laluan pengeluaran mesti tepat 4 aksara/digit.",
    "Name, valid email, phone number, and at least 6-character password are required.": "Nama, e-mel yang sah, nombor telefon dan kata laluan sekurang-kurangnya 6 aksara diperlukan.",
    "Already have an account? Sign in": "Sudah mempunyai akaun? Log masuk",
    "Don't have an account? Create account": "Belum mempunyai akaun? Cipta akaun",
  },
  tl: {
    "Minimum 6 characters": "Hindi bababa sa 6 na character",
    "Enter 4 characters/digits": "Maglagay ng 4 na character/digit",
    "Must be exactly 4 characters/digits.": "Dapat eksaktong 4 na character/digit.",
    "Must be exactly 4 characters/digits. Used to authorize withdrawals; you can change this later in your dashboard.": "Dapat eksaktong 4 na character/digit. Ginagamit ito para pahintulutan ang withdrawal at maaari itong baguhin sa dashboard.",
    "Password must be at least 6 characters.": "Dapat hindi bababa sa 6 na character ang password.",
    "Withdrawal password must be exactly 4 characters/digits.": "Dapat eksaktong 4 na character/digit ang withdrawal password.",
    "Name, valid email, phone number, and at least 6-character password are required.": "Kailangan ang pangalan, wastong email, numero ng telepono, at password na may hindi bababa sa 6 na character.",
    "Already have an account? Sign in": "May account ka na? Mag-sign in",
    "Don't have an account? Create account": "Wala ka pang account? Gumawa ng account",
  },
  ro: {
    "Minimum 6 characters": "Minimum 6 caractere",
    "Enter 4 characters/digits": "Introdu 4 caractere/cifre",
    "Must be exactly 4 characters/digits.": "Trebuie să conțină exact 4 caractere/cifre.",
    "Must be exactly 4 characters/digits. Used to authorize withdrawals; you can change this later in your dashboard.": "Trebuie să conțină exact 4 caractere/cifre. Autorizează retragerile și poate fi schimbată ulterior din tabloul de bord.",
    "Password must be at least 6 characters.": "Parola trebuie să aibă cel puțin 6 caractere.",
    "Withdrawal password must be exactly 4 characters/digits.": "Parola de retragere trebuie să conțină exact 4 caractere/cifre.",
    "Name, valid email, phone number, and at least 6-character password are required.": "Sunt necesare numele, o adresă de e-mail validă, numărul de telefon și o parolă de cel puțin 6 caractere.",
    "Already have an account? Sign in": "Ai deja un cont? Conectează-te",
    "Don't have an account? Create account": "Nu ai cont? Creează un cont",
  },
  el: {
    "Minimum 6 characters": "Τουλάχιστον 6 χαρακτήρες",
    "Enter 4 characters/digits": "Εισαγάγετε 4 χαρακτήρες/ψηφία",
    "Must be exactly 4 characters/digits.": "Πρέπει να περιέχει ακριβώς 4 χαρακτήρες/ψηφία.",
    "Must be exactly 4 characters/digits. Used to authorize withdrawals; you can change this later in your dashboard.": "Πρέπει να περιέχει ακριβώς 4 χαρακτήρες/ψηφία. Χρησιμοποιείται για την έγκριση αναλήψεων και μπορείτε να την αλλάξετε αργότερα στον πίνακα ελέγχου.",
    "Password must be at least 6 characters.": "Ο κωδικός πρόσβασης πρέπει να έχει τουλάχιστον 6 χαρακτήρες.",
    "Withdrawal password must be exactly 4 characters/digits.": "Ο κωδικός ανάληψης πρέπει να περιέχει ακριβώς 4 χαρακτήρες/ψηφία.",
    "Name, valid email, phone number, and at least 6-character password are required.": "Απαιτούνται όνομα, έγκυρο email, αριθμός τηλεφώνου και κωδικός πρόσβασης τουλάχιστον 6 χαρακτήρων.",
    "Already have an account? Sign in": "Έχετε ήδη λογαριασμό; Συνδεθείτε",
    "Don't have an account? Create account": "Δεν έχετε λογαριασμό; Δημιουργήστε έναν",
  },
  cs: {
    "Minimum 6 characters": "Nejméně 6 znaků",
    "Enter 4 characters/digits": "Zadejte 4 znaky/číslice",
    "Must be exactly 4 characters/digits.": "Musí obsahovat přesně 4 znaky/číslice.",
    "Must be exactly 4 characters/digits. Used to authorize withdrawals; you can change this later in your dashboard.": "Musí obsahovat přesně 4 znaky/číslice. Slouží k ověření výběrů a později jej můžete změnit na nástěnce.",
    "Password must be at least 6 characters.": "Heslo musí mít alespoň 6 znaků.",
    "Withdrawal password must be exactly 4 characters/digits.": "Heslo pro výběr musí obsahovat přesně 4 znaky/číslice.",
    "Name, valid email, phone number, and at least 6-character password are required.": "Je nutné zadat jméno, platný e-mail, telefonní číslo a heslo o délce alespoň 6 znaků.",
    "Already have an account? Sign in": "Už máte účet? Přihlaste se",
    "Don't have an account? Create account": "Nemáte účet? Vytvořte si ho",
  },
  sv: {
    "Minimum 6 characters": "Minst 6 tecken",
    "Enter 4 characters/digits": "Ange 4 tecken/siffror",
    "Must be exactly 4 characters/digits.": "Måste innehålla exakt 4 tecken/siffror.",
    "Must be exactly 4 characters/digits. Used to authorize withdrawals; you can change this later in your dashboard.": "Måste innehålla exakt 4 tecken/siffror. Används för att godkänna uttag och kan ändras senare i din instrumentpanel.",
    "Password must be at least 6 characters.": "Lösenordet måste innehålla minst 6 tecken.",
    "Withdrawal password must be exactly 4 characters/digits.": "Uttagslösenordet måste innehålla exakt 4 tecken/siffror.",
    "Name, valid email, phone number, and at least 6-character password are required.": "Namn, giltig e-postadress, telefonnummer och ett lösenord med minst 6 tecken krävs.",
    "Already have an account? Sign in": "Har du redan ett konto? Logga in",
    "Don't have an account? Create account": "Har du inget konto? Skapa ett konto",
  },
  hu: {
    "Minimum 6 characters": "Legalább 6 karakter",
    "Enter 4 characters/digits": "Adjon meg 4 karaktert/számjegyet",
    "Must be exactly 4 characters/digits.": "Pontosan 4 karaktert/számjegyet kell tartalmaznia.",
    "Must be exactly 4 characters/digits. Used to authorize withdrawals; you can change this later in your dashboard.": "Pontosan 4 karaktert/számjegyet kell tartalmaznia. A kiutalásokat hitelesíti, és később a vezérlőpulton módosítható.",
    "Password must be at least 6 characters.": "A jelszónak legalább 6 karakter hosszúnak kell lennie.",
    "Withdrawal password must be exactly 4 characters/digits.": "A kiutalási jelszónak pontosan 4 karaktert/számjegyet kell tartalmaznia.",
    "Name, valid email, phone number, and at least 6-character password are required.": "Név, érvényes e-mail-cím, telefonszám és legalább 6 karakteres jelszó szükséges.",
    "Already have an account? Sign in": "Már van fiókja? Jelentkezzen be",
    "Don't have an account? Create account": "Nincs fiókja? Hozzon létre egyet",
  },
  sw: {
    "Minimum 6 characters": "Angalau herufi 6",
    "Enter 4 characters/digits": "Weka herufi/nambari 4",
    "Must be exactly 4 characters/digits.": "Lazima iwe na herufi/nambari 4 kamili.",
    "Must be exactly 4 characters/digits. Used to authorize withdrawals; you can change this later in your dashboard.": "Lazima iwe na herufi/nambari 4 kamili. Hutumika kuthibitisha utoaji wa pesa na unaweza kuibadilisha baadaye kwenye dashibodi.",
    "Password must be at least 6 characters.": "Nenosiri lazima liwe na angalau herufi 6.",
    "Withdrawal password must be exactly 4 characters/digits.": "Nenosiri la kutoa pesa lazima liwe na herufi/nambari 4 kamili.",
    "Name, valid email, phone number, and at least 6-character password are required.": "Jina, barua pepe halali, nambari ya simu na nenosiri lenye angalau herufi 6 vinahitajika.",
    "Already have an account? Sign in": "Tayari una akaunti? Ingia",
    "Don't have an account? Create account": "Huna akaunti? Fungua akaunti",
  },
};
Object.entries(localizedAuthRules).forEach(([language, phrases]) => {
  translations[language] = translations[language] || {};
  Object.assign(translations[language], phrases);
});

const localizedWithdrawalPasswordLabels = {
  en: "Withdrawal Password",
  es: "Contraseña de retiro",
  fr: "Mot de passe de retrait",
  de: "Auszahlungspasswort",
  pt: "Senha de saque",
  it: "Password di prelievo",
  nl: "Opnamewachtwoord",
  pl: "Hasło wypłat",
  uk: "Пароль для виведення коштів",
  ru: "Пароль для вывода средств",
  tr: "Para Çekme Şifresi",
  ar: "كلمة مرور السحب",
  hi: "निकासी पासवर्ड",
  bn: "উত্তোলন পাসওয়ার্ড",
  ur: "رقم نکلوانے کا پاس ورڈ",
  zh: "提现密码",
  ja: "出金パスワード",
  ko: "출금 비밀번호",
  vi: "Mật khẩu rút tiền",
  th: "รหัสผ่านถอนเงิน",
  id: "Kata Sandi Penarikan",
  ms: "Kata Laluan Pengeluaran",
  tl: "Password sa Pag-withdraw",
  ro: "Parolă de retragere",
  el: "Κωδικός ανάληψης",
  cs: "Heslo pro výběr",
  sv: "Uttagslösenord",
  hu: "Kiutalási jelszó",
  sw: "Nenosiri la kutoa pesa",
};
Object.entries(localizedWithdrawalPasswordLabels).forEach(([language, label]) => {
  translations[language] = translations[language] || {};
  translations[language]["Withdrawal Password"] = label;
});

const activityTimeTranslations = {
  es: ["Ahora mismo", "Hace {minutes} min"],
  fr: ["À l’instant", "Il y a {minutes} min"],
  de: ["Gerade eben", "Vor {minutes} Min."],
  pt: ["Agora mesmo", "Há {minutes} min"],
  it: ["Proprio ora", "{minutes} min fa"],
  nl: ["Zojuist", "{minutes} min geleden"],
  pl: ["Przed chwilą", "{minutes} min temu"],
  uk: ["Щойно", "{minutes} хв тому"],
  ru: ["Только что", "{minutes} мин. назад"],
  tr: ["Şimdi", "{minutes} dk önce"],
  ar: ["الآن", "قبل {minutes} دقيقة"],
  hi: ["अभी", "{minutes} मिनट पहले"],
  bn: ["এখনই", "{minutes} মিনিট আগে"],
  ur: ["ابھی", "{minutes} منٹ پہلے"],
  zh: ["刚刚", "{minutes}分钟前"],
  ja: ["たった今", "{minutes}分前"],
  ko: ["방금", "{minutes}분 전"],
  vi: ["Vừa xong", "{minutes} phút trước"],
  th: ["เมื่อสักครู่", "{minutes} นาทีที่แล้ว"],
  id: ["Baru saja", "{minutes} menit lalu"],
  ms: ["Sebentar tadi", "{minutes} minit yang lalu"],
  tl: ["Ngayon lang", "{minutes} minuto ang nakalipas"],
  ro: ["Chiar acum", "Acum {minutes} min"],
  el: ["Μόλις τώρα", "Πριν από {minutes} λεπτά"],
  cs: ["Právě teď", "Před {minutes} min"],
  sv: ["Just nu", "För {minutes} min sedan"],
  hu: ["Épp most", "{minutes} perce"],
  sw: ["Hivi sasa", "Dakika {minutes} zilizopita"],
};
Object.entries(activityTimeTranslations).forEach(([language, values]) => {
  translations[language]["Just now"] = values[0];
  translations[language]["{minutes} mins ago"] = values[1];
});

Object.assign(translations.it, {
  "Sign In — Veltrix Capital": "Accedi — Veltrix Capital",
  "Reset Password — Veltrix Capital": "Reimposta la password — Veltrix Capital",
  "Create Account — Veltrix Capital": "Crea account — Veltrix Capital",
  "Investor Dashboard — Veltrix Capital": "Dashboard investitore — Veltrix Capital",
  "Sign in to manage your Standard, Pro, or VIP investments.": "Accedi per gestire i tuoi investimenti Standard, Pro o VIP.",
  "Enter email address or phone number": "Inserisci l’indirizzo e-mail o il numero di telefono",
  "Enter your password": "Inserisci la password",
  "Show password": "Mostra password",
  "e.g. Daniel Carter": "es. Daniel Carter",
  "Start investing globally from $100 across Standard, Pro, or VIP plans.": "Inizia a investire a livello globale da $100 con i piani Standard, Pro o VIP.",
  "Choose your country": "Scegli il tuo paese",
  "Other": "Altro",
  "Other (include +country code)": "Altro (includi il prefisso internazionale)",
  "Other (Specify below)": "Altro (specifica qui sotto)",
  "Americas": "Americhe",
  "Europe": "Europa",
  "Asia": "Asia",
  "Other Regions": "Altre regioni",
  "Preferred Tier": "Piano preferito",
  "Referral Code (optional)": "Codice referral (facoltativo)",
  "Enter referral code": "Inserisci il codice referral",
  "Withdrawal Password": "Password di prelievo",
  "Choose a withdrawal password": "Scegli una password per i prelievi",
  "I am 18 or older": "Ho almeno 18 anni",
  "Used to authorize withdrawals. You can change this later in your dashboard.": "Serve ad autorizzare i prelievi. Potrai modificarla in seguito dalla dashboard.",
  "Select a country to validate the matching dialing code.": "Seleziona un paese per verificare il prefisso telefonico corrispondente.",
  "Minimum 8 characters": "Minimo 8 caratteri",
  "Re-enter password": "Inserisci di nuovo la password",
  "Enter 6-digit code": "Inserisci il codice a 6 cifre",
  "Re-enter new password": "Inserisci di nuovo la nuova password",
  "Terms and Policy": "Termini e Informativa",
  "By creating an account, you agree to our Terms of Service and Privacy Policy.": "Creando un account, accetti i nostri Termini di servizio e l’Informativa sulla privacy.",
  "Your account is protected with encrypted security and dedicated withdrawal verification, and your information is kept strictly confidential.": "Il tuo account è protetto con sicurezza crittografata e verifica dedicata per i prelievi; le tue informazioni sono mantenute strettamente riservate.",
  "Standard — $100–$1,999 (minimum $100)": "Standard — $100–$1,999 (minimo $100)",
  "Pro — $2,000–$9,999 (minimum $2,000)": "Pro — $2,000–$9,999 (minimo $2,000)",
  "VIP — $10,000+ (minimum $10,000)": "VIP — $10,000+ (minimo $10,000)",
  "Global Account": "Account globale",
  "Default Payout:": "Pagamento predefinito:",
  "Default Withdrawal Wallet Address": "Indirizzo predefinito del wallet per i prelievi",
  "No withdrawal password set.": "Password di prelievo non impostata.",
  "Show": "Mostra",
  "Hide": "Nascondi",
  "Bonus Balance": "Saldo bonus",
  "$5 welcome · $3 referral. Unlocks after first deposit (or referral's deposit).": "Bonus di benvenuto di $5 · $3 per referral. Si sblocca dopo il primo deposito (o quello del referral).",
  "Referral Link": "Link referral",
  "Share your unique link. Earn a flat $3.00 bonus when a referred investor registers.": "Condividi il tuo link univoco. Ottieni un bonus fisso di $3,00 quando si registra un investitore invitato.",
  "Your referral code:": "Il tuo codice referral:",
  "Your referral link": "Il tuo link referral",
  "Copy Link": "Copia link",
  "No deposit submissions yet": "Nessun deposito inviato",
  "No withdrawal requests yet": "Nessuna richiesta di prelievo",
  "Platform Receiving Wallet Address": "Indirizzo del wallet di ricezione della piattaforma",
  "Address unavailable": "Indirizzo non disponibile",
  "Exact Crypto Amount to Send": "Importo esatto di criptovaluta da inviare",
  "Rate: 1 {symbol} = ${rate} USD. Send this exact amount to the wallet address above.": "Cambio: 1 {symbol} = ${rate} USD. Invia questo importo esatto all’indirizzo del wallet qui sopra.",
  "Alerts appear here whenever your balance is edited by admin or a deposit/withdrawal is updated.": "Qui appariranno gli avvisi quando l’amministratore modifica il saldo o aggiorna un deposito/prelievo.",
  "Update your personal information, default withdrawal wallet, or password.": "Aggiorna le informazioni personali, il wallet predefinito per i prelievi o la password.",
  "New Password (leave blank to keep current)": "Nuova password (lascia vuoto per mantenere quella attuale)",
  "Security / Withdrawal Password": "Sicurezza / Password di prelievo",
  "Set a separate password required for every withdrawal request. Verify with your account password when setting it, or use your account or current withdrawal password when changing it.": "Imposta una password separata richiesta per ogni prelievo. Verifica con la password dell’account quando la imposti; per modificarla, usa la password dell’account o quella attuale per i prelievi.",
  "Current Account Password": "Password attuale dell’account",
  "Current Withdrawal Password (when changing)": "Password attuale per i prelievi (per modificarla)",
  "New Withdrawal Password": "Nuova password di prelievo",
  "Confirm New Withdrawal Password": "Conferma la nuova password di prelievo",
  "Save Withdrawal Password": "Salva password di prelievo",
  "Forgot your login password?": "Hai dimenticato la password di accesso?",
  "Reset it here": "Reimpostala qui",
  "Connecting to support...": "Connessione all’assistenza...",
  "Your conversation will appear here.": "La tua conversazione apparirà qui.",
  "Press Enter to send · Shift+Enter for a new line.": "Premi Invio per inviare · Maiusc+Invio per una nuova riga.",
  "Unable to load support messages.": "Impossibile caricare i messaggi dell’assistenza.",
  "Alert marked as read.": "Avviso contrassegnato come letto.",
  "Unable to update this alert.": "Impossibile aggiornare questo avviso.",
  "Enter a valid deposit amount before copying.": "Inserisci un importo di deposito valido prima di copiarlo.",
  "Exact crypto amount copied to clipboard.": "Importo esatto in criptovaluta copiato negli appunti.",
  "Unable to copy the crypto amount.": "Impossibile copiare l’importo in criptovaluta.",
  "Wallet address is unavailable.": "L’indirizzo del wallet non è disponibile.",
  "Deposit wallet address copied to clipboard.": "Indirizzo del wallet di deposito copiato negli appunti.",
  "Unable to copy the wallet address.": "Impossibile copiare l’indirizzo del wallet.",
  "Deposit amount must be at least $100.": "L’importo del deposito deve essere almeno $100.",
  "Unable to calculate crypto amount for this deposit.": "Impossibile calcolare l’importo in criptovaluta per questo deposito.",
  "Please attach a transaction receipt image.": "Allega un’immagine della ricevuta della transazione.",
  "Enter the transaction hash or reference ID.": "Inserisci l’hash della transazione o l’ID di riferimento.",
  "Unable to submit deposit. Please try again.": "Impossibile inviare il deposito. Riprova.",
  "Deposit and receipt submitted! Awaiting admin confirmation.": "Deposito e ricevuta inviati. In attesa della conferma dell’amministratore.",
  "Unable to submit deposit. Check your connection and receipt image.": "Impossibile inviare il deposito. Controlla la connessione e l’immagine della ricevuta.",
  "Select an unlocked plan and enter a valid amount, wallet, and withdrawal password.": "Seleziona un piano sbloccato e inserisci un importo valido, il wallet e la password di prelievo.",
  "Unable to submit withdrawal request.": "Impossibile inviare la richiesta di prelievo.",
  "Withdrawal request submitted and pending admin approval.": "Richiesta di prelievo inviata, in attesa dell’approvazione dell’amministratore.",
  "Unable to submit withdrawal request. Please try again.": "Impossibile inviare la richiesta di prelievo. Riprova.",
  "Referral link copied.": "Link referral copiato.",
  "Unable to copy referral link.": "Impossibile copiare il link referral.",
  "Copy is unavailable. Select and copy the link.": "Copia non disponibile. Seleziona e copia il link.",
  "Unable to save profile changes.": "Impossibile salvare le modifiche del profilo.",
  "Profile settings saved.": "Impostazioni del profilo salvate.",
  "Unable to update withdrawal password.": "Impossibile aggiornare la password di prelievo.",
  "All alerts marked as read.": "Tutti gli avvisi sono stati contrassegnati come letti.",
  "Unable to mark alerts as read.": "Impossibile contrassegnare gli avvisi come letti.",
  "No messages yet. Send a message to start a conversation.": "Non ci sono ancora messaggi. Invia un messaggio per avviare una conversazione.",
  "Reset Your Password": "Reimposta la password",
  "Request a reset code using your registered email address or phone number.": "Richiedi un codice di reimpostazione tramite l’indirizzo e-mail o il numero di telefono registrato.",
  "Send code by": "Invia il codice tramite",
  "Country (for phone verification)": "Paese (per la verifica telefonica)",
  "Registered Email Address": "Indirizzo e-mail registrato",
  "Registered Phone Number": "Numero di telefono registrato",
  "Code will be sent only to your email address.": "Il codice verrà inviato solo al tuo indirizzo e-mail.",
  "Code will be sent to your registered phone number.": "Il codice verrà inviato al numero di telefono registrato.",
  "Send Verification Code": "Invia codice di verifica",
  "6-Digit Verification Code": "Codice di verifica a 6 cifre",
  "New Password": "Nuova password",
  "Confirm New Password": "Conferma la nuova password",
  "Update Password": "Aggiorna password",
  "Resend Code": "Invia di nuovo il codice",
  "Change Method": "Cambia metodo",
  "Local demo reset code": "Codice di reimpostazione demo locale",
  "Copy": "Copia",
  "Copied": "Copiato",
  "Back to Login": "Torna all’accesso",
  "New Password (leave blank to keep current)": "Nuova password (lascia vuoto per mantenere quella attuale)",
  "Code clears in {minutes}:{seconds}": "Il codice scade tra {minutes}:{seconds}",
  "Sent to {method}: {identifier}": "Inviato a {method}: {identifier}",
  "Verified format: {normalized}": "Formato verificato: {normalized}",
  "Enter a valid number starting with + (7–15 digits).": "Inserisci un numero valido che inizi con + (7–15 cifre).",
  "Phone number does not match {country} (+{dial}). Example: {example}": "Il numero non corrisponde a {country} (+{dial}). Esempio: {example}",
  "For Other countries, enter a valid number starting with + (7–15 digits).": "Per gli altri paesi, inserisci un numero valido che inizi con + (7–15 cifre).",
  "Enter a valid phone number.": "Inserisci un numero di telefono valido.",
  "Enter a valid registered email address.": "Inserisci un indirizzo e-mail registrato valido.",
  "Please fill in your name, email, country, and phone number.": "Inserisci nome, e-mail, paese e numero di telefono.",
  "Enter a valid email address.": "Inserisci un indirizzo e-mail valido.",
  "Confirm that you are 18 or older to register.": "Conferma di avere almeno 18 anni per registrarti.",
  "Please specify your country name.": "Specifica il nome del paese.",
  "Password must be at least 6 characters.": "La password deve contenere almeno 6 caratteri.",
  "Withdrawal password must be exactly 4 characters/digits.": "La password di prelievo deve contenere esattamente 4 caratteri/cifre.",
  "Passwords do not match. Please check and try again.": "Le password non coincidono. Controlla e riprova.",
  "Incorrect email or password": "E-mail o password non corretti.",
  "Unable to sign in. Please try again.": "Impossibile accedere. Riprova.",
  "Login successful. Opening dashboard...": "Accesso riuscito. Apertura della dashboard...",
  "Unable to create your account.": "Impossibile creare l’account.",
  "Unable to connect. Please try again.": "Impossibile connettersi. Riprova.",
  "Unable to request a reset code.": "Impossibile richiedere un codice di reimpostazione.",
  "Unable to update the password.": "Impossibile aggiornare la password.",
  "Requesting Code...": "Richiesta del codice...",
  "Updating Password...": "Aggiornamento della password...",
  "Enter valid registration details.": "Inserisci dati di registrazione validi.",
  "Name, valid email, phone number, and at least 6-character password are required.": "Sono richiesti nome, e-mail valida, numero di telefono e una password di almeno 6 caratteri.",
  "Choose a valid investment plan.": "Scegli un piano di investimento valido.",
  "Country is required.": "Il paese è obbligatorio.",
  "Country must be 80 characters or fewer.": "Il nome del paese non può superare gli 80 caratteri.",
  "Email is already registered.": "L’indirizzo e-mail è già registrato.",
  "Phone number is already registered.": "Il numero di telefono è già registrato.",
  "Invalid email or password.": "E-mail o password non validi.",
  "Choose email or phone and enter your registered contact.": "Scegli e-mail o telefono e inserisci il recapito registrato.",
  "Choose email or phone and enter the registered contact.": "Scegli e-mail o telefono e inserisci il recapito registrato.",
  "Password reset is temporarily unavailable. Please try again.": "La reimpostazione della password è temporaneamente indisponibile. Riprova.",
  "Unable to deliver the reset code by {method}. Please try again later.": "Impossibile inviare il codice di reimpostazione tramite {method}. Riprova più tardi.",
  "Enter your registered contact, reset code, and new password.": "Inserisci il recapito registrato, il codice di reimpostazione e la nuova password.",
  "Enter the 6-digit reset code.": "Inserisci il codice di reimpostazione a 6 cifre.",
  "Invalid reset code.": "Codice di reimpostazione non valido.",
  "Reset code has expired.": "Il codice di reimpostazione è scaduto.",
  "Too many invalid attempts. Request a new reset code.": "Troppi tentativi non validi. Richiedi un nuovo codice di reimpostazione.",
  "Sign in to use live support chat.": "Accedi per usare la chat di assistenza.",
  "Investor account not found.": "Account investitore non trovato.",
  "Enter a message between 1 and 4,000 characters.": "Inserisci un messaggio da 1 a 4.000 caratteri.",
  "Sign in to update alerts.": "Accedi per aggiornare gli avvisi.",
  "Alert not found.": "Avviso non trovato.",
  "Invalid deposit amount.": "Importo del deposito non valido.",
  "Minimum deposit is $100.": "Il deposito minimo è $100.",
  "Select a supported deposit network.": "Seleziona una rete di deposito supportata.",
  "Crypto amount and symbol must match the selected network.": "L’importo e il simbolo della criptovaluta devono corrispondere alla rete selezionata.",
  "Invalid crypto amount.": "Importo in criptovaluta non valido.",
  "Crypto amount is too small for the selected network.": "L’importo in criptovaluta è troppo basso per la rete selezionata.",
  "Transaction reference and receipt image are required.": "Sono richiesti il riferimento della transazione e l’immagine della ricevuta.",
  "Please sign in before submitting a deposit.": "Accedi prima di inviare un deposito.",
  "Sign in to request a withdrawal.": "Accedi per richiedere un prelievo.",
  "Enter valid withdrawal details.": "Inserisci dati di prelievo validi.",
  "Enter your withdrawal password.": "Inserisci la password di prelievo.",
  "Invalid withdrawal amount.": "Importo del prelievo non valido.",
  "Select an eligible plan for this withdrawal.": "Seleziona un piano idoneo per questo prelievo.",
  "Enter a valid amount and destination wallet address.": "Inserisci un importo valido e l’indirizzo del wallet di destinazione.",
  "Set a withdrawal password in Security settings before requesting a withdrawal.": "Imposta una password di prelievo nelle impostazioni di sicurezza prima di richiedere un prelievo.",
  "Your withdrawal password is incorrect.": "La password di prelievo non è corretta.",
  "Approved plan not found.": "Piano approvato non trovato.",
  "This plan does not have a valid approval timestamp.": "Questo piano non ha una data di approvazione valida.",
  "Withdrawal amount exceeds your unlocked profit and bonus balance.": "L’importo del prelievo supera i profitti sbloccati e il saldo bonus.",
  "Sign in to update your profile.": "Accedi per aggiornare il profilo.",
  "Sign in to update your withdrawal password.": "Accedi per aggiornare la password di prelievo.",
  "Enter valid password details.": "Inserisci dati validi per la password.",
  "Password fields must contain text.": "I campi della password devono contenere del testo.",
  "Withdrawal passwords do not match.": "Le password di prelievo non coincidono.",
  "Enter your current account password or current withdrawal password.": "Inserisci la password attuale dell’account o quella di prelievo.",
  "Enter your current account password to set a withdrawal password.": "Inserisci la password attuale dell’account per impostare una password di prelievo.",
  "Enter the 6-digit verification code.": "Inserisci il codice di verifica a 6 cifre.",
  "New password must be at least 8 characters.": "La nuova password deve contenere almeno 8 caratteri.",
  "New passwords do not match.": "Le nuove password non coincidono.",
  "If an account matches, a reset code will be sent to that contact.": "Se esiste un account corrispondente, invieremo un codice di reimpostazione a quel recapito.",
  "Password updated successfully. Redirecting to sign in...": "Password aggiornata. Reindirizzamento alla pagina di accesso...",
  "Unable to copy the code. Select and copy it manually.": "Impossibile copiare il codice. Selezionalo e copialo manualmente.",
});

const supportedLanguages = new Set(Object.keys(languageNames));
const translationTextState = new WeakMap();
const translationAttributeState = new WeakMap();
const translationValuesByElement = new WeakMap();
const countryOptionLabels = new WeakMap();

function interpolateTranslation(template, values) {
  return template.replace(/\{(\w+)\}/g, (placeholder, key) => (
    Object.prototype.hasOwnProperty.call(values, key) ? String(values[key]) : placeholder
  ));
}

function translatePhrase(key, language = activeLanguage, values = {}) {
  return t(key, key, values, language);
}

function getStoredLanguage() {
  try {
    const storedLanguage = localStorage.getItem("veltrix_lang");
    if (supportedLanguages.has(storedLanguage)) return storedLanguage;
    if (storedLanguage !== null) localStorage.removeItem("veltrix_lang");
    return "en";
  } catch (error) {
    console.warn("Language preference could not be read from local storage.", error);
    return "en";
  }
}

let activeLanguage = isAdminPage ? "en" : getStoredLanguage();
function t(key, fallback = key, values = {}, language = activeLanguage) {
  const normalizedKey = typeof key === "string" && key.trim()
    ? key
    : typeof fallback === "string" && fallback.trim()
      ? fallback
      : String(key ?? "").trim();
  const selectedLanguage = isAdminPage ? "en" : language;
  const candidates = [
    translations[selectedLanguage]?.[normalizedKey],
    translations.en?.[normalizedKey],
    fallback,
    normalizedKey,
  ];
  const phrase = candidates.find((candidate) => (
    typeof candidate === "string" && candidate.trim().length > 0
  ));
  return interpolateTranslation(phrase || normalizedKey || "—", values);
}

window.t = t;

function localizeTextNode(node, language) {
  const parent = node.parentElement;
  if (!parent || parent.closest(".brand, #userDisplayName, .chat-message, .country-name-select, [data-no-translate]")) return;
  if (parent.closest("script, style")) return;

  const currentText = node.nodeValue;
  const state = translationTextState.get(node);
  const originalText = state && (currentText === state.rendered || currentText === state.original)
    ? state.original
    : currentText;
  const trimmedText = originalText.trim();
  if (!trimmedText) return;
  const i18nElement = parent.closest("[data-i18n]");
  const key = i18nElement?.dataset.i18n || trimmedText;
  const values = i18nElement ? translationValuesByElement.get(i18nElement) || {} : {};
  const translation = translatePhrase(key, language, values);
  const leadingSpace = originalText.match(/^\s*/)?.[0] || "";
  const trailingSpace = originalText.match(/\s*$/)?.[0] || "";
  const rendered = `${leadingSpace}${translation}${trailingSpace}`;

  translationTextState.set(node, { original: originalText, rendered });
  if (currentText !== rendered) node.nodeValue = rendered;
}

function localizeAttribute(element, attribute, language) {
  const currentValue = element.getAttribute(attribute);
  if (currentValue === null) return;

  let state = translationAttributeState.get(element);
  if (!state) {
    state = {};
    translationAttributeState.set(element, state);
  }
  const previous = state[attribute];
  const original = previous && (currentValue === previous.rendered || currentValue === previous.original)
    ? previous.original
    : currentValue;
  const explicitKey = attribute === "placeholder"
    ? element.dataset.i18nPlaceholder
    : attribute === "aria-label"
      ? element.dataset.i18nAriaLabel
      : null;
  const translationKey = explicitKey && original === explicitKey ? explicitKey : original;
  const rendered = translatePhrase(translationKey, language);

  state[attribute] = { original, rendered };
  if (currentValue !== rendered) element.setAttribute(attribute, rendered);
}

function localizeElementText(element, language) {
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  let textNode = walker.nextNode();
  while (textNode) {
    localizeTextNode(textNode, language);
    textNode = walker.nextNode();
  }
}

function localizeCountrySelects(language) {
  let englishRegions;
  let localizedRegions;
  try {
    englishRegions = new Intl.DisplayNames(["en"], { type: "region" });
    localizedRegions = new Intl.DisplayNames([language], { type: "region" });
  } catch (error) {
    console.warn("Country names could not be localized.", error);
    return;
  }

  const normalized = (value) => value.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const regionCodes = new Map();
  for (let first = 65; first <= 90; first += 1) {
    for (let second = 65; second <= 90; second += 1) {
      const code = String.fromCharCode(first, second);
      const name = englishRegions.of(code);
      if (name && name !== code && !regionCodes.has(normalized(name))) {
        regionCodes.set(normalized(name), code);
      }
    }
  }
  [
    ["Czech Republic", "CZ"],
    ["Turkey", "TR"],
    ["Vatican City", "VA"],
  ].forEach(([name, code]) => regionCodes.set(normalized(name), code));

  document.querySelectorAll(".country-name-select").forEach((select) => {
    [...select.options].forEach((option) => {
      let original = countryOptionLabels.get(option);
      if (original === undefined) {
        original = option.textContent;
        countryOptionLabels.set(option, original);
      }
      const countryLabel = original.match(/^(.*?)\s*(\([+]\d+\))$/);
      const countryName = countryLabel ? countryLabel[1] : original;
      const countryCode = countryLabel ? countryLabel[2] : "";
      const code = regionCodes.get(normalized(countryName));
      if (code) {
        option.textContent = `${localizedRegions.of(code) || countryName}${countryCode ? ` ${countryCode}` : ""}`;
      } else if (original === "Choose your country") {
        option.textContent = t(original, original, {}, language);
      } else if (original === "Other") {
        option.textContent = t("Other", "Other", {}, language);
      } else if (original === "Other (include +country code)") {
        option.textContent = t(original, original, {}, language);
      } else if (original === "Other (Specify below)") {
        option.textContent = t(original, original, {}, language);
      } else {
        option.textContent = original;
      }
    });
    select.querySelectorAll("optgroup").forEach((group) => {
      const original = group.dataset.originalLabel || group.label;
      group.dataset.originalLabel = original;
      group.label = t(original, original, {}, language);
    });
  });
}

function applyLanguage(language, persist = false) {
  if (isAdminPage) return;
  const requestedLanguage = language || getStoredLanguage();
  const selectedLanguage = supportedLanguages.has(requestedLanguage) ? requestedLanguage : "en";
  activeLanguage = selectedLanguage;
  if (persist) {
    try {
      localStorage.setItem("veltrix_lang", selectedLanguage);
    } catch (error) {
      console.warn("Language preference could not be saved to local storage.", error);
    }
  }
  document.documentElement.lang = selectedLanguage;
  const selectors = document.querySelectorAll("[data-language-selector]");
  selectors.forEach((selector) => {
    selector.value = selectedLanguage;
    updateLanguagePicker(selector, selectedLanguage);
  });

  localizeElementText(document.head, selectedLanguage);
  localizeElementText(document.body, selectedLanguage);

  document.querySelectorAll(
    "[placeholder], [aria-label], [title], [data-i18n-placeholder], [data-i18n-aria-label]",
  ).forEach((element) => {
    ["placeholder", "aria-label", "title"].forEach((attribute) => {
      localizeAttribute(element, attribute, selectedLanguage);
    });
  });
  localizeCountrySelects(selectedLanguage);
  document.querySelectorAll("option[data-tier-option]").forEach((option) => {
    const tier = option.dataset.tierOption;
    const original = option.dataset.originalText || option.textContent;
    option.dataset.originalText = original;
    option.textContent = selectedLanguage === "en"
      ? original
      : `${t(`${tier} Plan`, `${tier} Plan`, {}, selectedLanguage)} — ${option.dataset.tierRange} (${t(
        "Minimum deposit:",
        "Minimum deposit:",
        {},
        selectedLanguage,
      )} ${option.dataset.tierMinimum})`;
  });
}

window.setTranslatedText = (element, key, values = {}) => {
  if (!element) return;
  if (!isAdminPage) {
    element.dataset.i18n = key;
    translationValuesByElement.set(element, values);
  }
  element.textContent = t(key, key, values, activeLanguage);
};

window.refreshTranslations = () => {
  if (!isAdminPage) applyLanguage(activeLanguage);
};

function setLanguage(language) {
  if (!isHomePage) return;
  applyLanguage(language, true);
}

const languagePickerStates = new WeakMap();
let languagePickerCounter = 0;

function updateLanguagePicker(selector, language) {
  const picker = languagePickerStates.get(selector);
  if (!picker) return;

  picker.selectedFlag.src = `/static/flags/${languageFlagCodes[language]}.png`;
  picker.selectedName.textContent = languageNames[language];
  picker.trigger.setAttribute("aria-valuetext", languageNames[language]);
  picker.optionButtons.forEach(({ code, button }) => {
    button.setAttribute("aria-selected", String(code === language));
  });
}

function setLanguagePickerExpanded(picker, expanded, focusIndex) {
  picker.options.hidden = !expanded;
  picker.root.classList.toggle("is-open", expanded);
  picker.trigger.setAttribute("aria-expanded", String(expanded));
  if (expanded && Number.isInteger(focusIndex)) {
    picker.optionButtons[focusIndex]?.button.focus();
  }
}

function createLanguagePicker(selector) {
  const parent = selector.parentElement;
  const root = document.createElement("div");
  root.className = "language-picker";
  const trigger = document.createElement("button");
  trigger.type = "button";
  trigger.className = "language-select language-picker-trigger";
  trigger.id = `languagePickerTrigger${++languagePickerCounter}`;
  trigger.setAttribute("role", "combobox");
  trigger.setAttribute("aria-haspopup", "listbox");
  trigger.setAttribute("aria-expanded", "false");
  trigger.setAttribute("aria-controls", `${trigger.id}Options`);
  trigger.setAttribute("aria-label", selector.getAttribute("aria-label") || "Select language");

  const selectedFlag = document.createElement("img");
  selectedFlag.className = "language-flag";
  selectedFlag.alt = "";
  selectedFlag.width = 20;
  selectedFlag.height = 14;
  selectedFlag.setAttribute("aria-hidden", "true");
  const selectedName = document.createElement("span");
  selectedName.className = "language-picker-name";
  trigger.append(selectedFlag, selectedName);

  const options = document.createElement("div");
  options.className = "language-picker-options";
  options.id = `${trigger.id}Options`;
  options.setAttribute("role", "listbox");
  options.setAttribute("aria-label", selector.getAttribute("aria-label") || "Select language");
  options.hidden = true;

  const optionButtons = [];
  Object.entries(languageNames).forEach(([code, name]) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "language-picker-option";
    button.dataset.languageCode = code;
    button.setAttribute("role", "option");
    button.setAttribute("aria-selected", "false");

    const flag = document.createElement("img");
    flag.className = "language-flag";
    flag.src = `/static/flags/${languageFlagCodes[code]}.png`;
    flag.alt = "";
    flag.width = 20;
    flag.height = 14;
    flag.loading = "lazy";
    flag.decoding = "async";
    flag.setAttribute("aria-hidden", "true");

    const label = document.createElement("span");
    label.textContent = name;
    button.append(flag, label);
    options.append(button);
    optionButtons.push({ code, button });
  });

  const picker = { root, trigger, options, selectedFlag, selectedName, optionButtons };
  languagePickerStates.set(selector, picker);
  selector.classList.add("language-select-native");
  selector.setAttribute("aria-hidden", "true");
  selector.tabIndex = -1;
  parent.insertBefore(root, selector);
  root.append(selector, trigger, options);
  updateLanguagePicker(selector, selector.value);

  if (selector.id) {
    document.querySelectorAll("label[for]").forEach((label) => {
      if (label.htmlFor === selector.id) label.htmlFor = trigger.id;
    });
  }

  trigger.addEventListener("click", () => {
    setLanguagePickerExpanded(picker, options.hidden);
  });
  trigger.addEventListener("keydown", (event) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      setLanguagePickerExpanded(picker, true, event.key === "ArrowDown" ? 0 : optionButtons.length - 1);
    } else if (event.key === "Escape") {
      setLanguagePickerExpanded(picker, false);
    }
  });
  options.addEventListener("keydown", (event) => {
    const currentIndex = optionButtons.findIndex(({ button }) => button === document.activeElement);
    let nextIndex = currentIndex;
    if (event.key === "ArrowDown") nextIndex = (currentIndex + 1) % optionButtons.length;
    else if (event.key === "ArrowUp") nextIndex = (currentIndex - 1 + optionButtons.length) % optionButtons.length;
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = optionButtons.length - 1;
    else if (event.key === "Escape") {
      event.preventDefault();
      setLanguagePickerExpanded(picker, false);
      trigger.focus();
      return;
    } else {
      return;
    }
    event.preventDefault();
    optionButtons[nextIndex].button.focus();
  });
  optionButtons.forEach(({ code, button }) => {
    button.addEventListener("click", () => {
      selector.value = code;
      selector.dispatchEvent(new Event("change", { bubbles: true }));
      setLanguagePickerExpanded(picker, false);
      trigger.focus();
    });
  });
  root.addEventListener("focusout", () => {
    window.setTimeout(() => {
      if (!root.contains(document.activeElement)) setLanguagePickerExpanded(picker, false);
    }, 0);
  });
}

if (isHomePage) {
  document.addEventListener("pointerdown", (event) => {
    document.querySelectorAll(".language-picker.is-open").forEach((root) => {
      if (root.contains(event.target)) return;
      const selector = root.querySelector("[data-language-selector]");
      const picker = selector && languagePickerStates.get(selector);
      if (picker) setLanguagePickerExpanded(picker, false);
    });
  });
}

const languageSelectors = isHomePage ? document.querySelectorAll("[data-language-selector]") : [];
languageSelectors.forEach((selector) => {
  selector.replaceChildren();
  Object.entries(languageNames).forEach(([code, name]) => {
    const option = document.createElement("option");
    option.value = code;
    option.textContent = name;
    selector.append(option);
  });
  createLanguagePicker(selector);
});

languageSelectors.forEach((selector) => {
  selector.addEventListener("change", () => setLanguage(selector.value));
});

// Translate synchronously before Chrome can offer or apply page-level auto-translation.
if (!isAdminPage) {
  applyLanguage(getStoredLanguage());
  document.addEventListener("DOMContentLoaded", () => applyLanguage(getStoredLanguage()));
  window.addEventListener("pageshow", () => applyLanguage(getStoredLanguage()));
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") applyLanguage(getStoredLanguage());
  });
}

// Keep dynamically rendered fixed UI in the selected language without touching user messages.
const languageObserver = isAdminPage ? null : new MutationObserver((mutations) => {
  const language = activeLanguage;
  mutations.forEach((mutation) => {
    if (mutation.type === "characterData") {
      localizeTextNode(mutation.target, language);
      return;
    }
    if (mutation.type === "attributes") {
      if (mutation.attributeName === "data-i18n") {
        localizeElementText(mutation.target, language);
      } else if (mutation.attributeName === "data-i18n-placeholder") {
        localizeAttribute(mutation.target, "placeholder", language);
      } else if (mutation.attributeName === "data-i18n-aria-label") {
        localizeAttribute(mutation.target, "aria-label", language);
      } else {
        localizeAttribute(mutation.target, mutation.attributeName, language);
      }
      return;
    }
    mutation.addedNodes.forEach((addedNode) => {
      if (addedNode.nodeType === Node.TEXT_NODE) {
        localizeTextNode(addedNode, language);
      } else if (addedNode.nodeType === Node.ELEMENT_NODE) {
        localizeElementText(addedNode, language);
        if (addedNode.matches(
          "[placeholder], [aria-label], [title], [data-i18n-placeholder], [data-i18n-aria-label]",
        )) {
          ["placeholder", "aria-label", "title"].forEach((attribute) => {
            localizeAttribute(addedNode, attribute, language);
          });
        }
        addedNode.querySelectorAll(
          "[placeholder], [aria-label], [title], [data-i18n-placeholder], [data-i18n-aria-label]",
        ).forEach((element) => {
          ["placeholder", "aria-label", "title"].forEach((attribute) => {
            localizeAttribute(element, attribute, language);
          });
        });
      }
    });
  });
});
if (languageObserver) {
  languageObserver.observe(document.body, {
    attributes: true,
    attributeFilter: [
      "placeholder",
      "aria-label",
      "title",
      "data-i18n",
      "data-i18n-placeholder",
      "data-i18n-aria-label",
    ],
    childList: true,
    characterData: true,
    subtree: true,
  });
}

if (!isAdminPage) {
  window.addEventListener("storage", (event) => {
    if (event.key === "veltrix_lang") {
      activeLanguage = getStoredLanguage();
      applyLanguage(activeLanguage);
    }
  });
}

const amountInput = document.getElementById("investmentAmount");
const tierButtons = document.querySelectorAll(".tier-btn");
const amountNotice = document.getElementById("amountNotice");

const resPlan = document.getElementById("resPlan");
const resDaily = document.getElementById("resDaily");
const resWeekly = document.getElementById("resWeekly");
const resMonthly = document.getElementById("resMonthly");
const resLockNote = document.getElementById("resLockNote");

// Keep the calculator limited to pages that have its controls so this file can host shared password toggles.
if (amountInput && amountNotice && resPlan && resDaily && resWeekly && resMonthly && resLockNote && tierButtons.length) {
  let currentRate = 0.08;
  let currentLock = "30 days";
  let currentPlanName = "Pro";

  function formatMoney(value) {
    return "$" + value.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }

  function updateCalculator() {
    let rawAmount = parseFloat(amountInput.value);

    if (isNaN(rawAmount) || rawAmount < 100) {
      window.setTranslatedText(amountNotice, "Minimum investment is $100. Calculating from $100.");
      amountNotice.style.color = "#f59e0b";
      rawAmount = 100;
    } else {
      window.setTranslatedText(amountNotice, "Minimum deposit is $100.");
      amountNotice.style.color = "#94a3b8";
    }

    const daily = rawAmount * currentRate;
    const weekly = daily * 7;
    const monthly = daily * 30;

    const planName = document.createElement("span");
    window.setTranslatedText(planName, currentPlanName);
    resPlan.replaceChildren(planName, ` (${(currentRate * 100).toFixed(3)}%)`);
    resDaily.textContent = formatMoney(daily);
    resWeekly.textContent = formatMoney(weekly);
    resMonthly.textContent = formatMoney(monthly);
    window.setTranslatedText(resLockNote, "Lock: {days} days from approval", {
      days: parseInt(currentLock, 10),
    });
  }

  tierButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      tierButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      currentRate = parseFloat(btn.dataset.rate);
      currentLock = btn.dataset.lock;
      currentPlanName = btn.dataset.name;
      updateCalculator();
    });
  });

  amountInput.addEventListener("input", updateCalculator);

  updateCalculator();
}

// Reveal a required free-text country only for the catch-all registration selection.
const registrationCountrySelect = document.getElementById("country");
const otherCountryInput = document.getElementById("other-country-group");
const otherCountryContainer = document.getElementById("other-country-container");
if (registrationCountrySelect && otherCountryInput && otherCountryContainer) {
  function syncOtherCountryField() {
    const isOtherCountry = registrationCountrySelect.value === "Other";
    otherCountryContainer.hidden = !isOtherCountry;
    otherCountryInput.required = isOtherCountry;
    if (!isOtherCountry) otherCountryInput.value = "";
  }

  registrationCountrySelect.addEventListener("change", syncOtherCountryField);
  syncOtherCountryField();
}

// Route the fixed dashboard actions through the existing tab system and reveal their panels before scrolling.
document.querySelectorAll("[data-action-bar-tab]").forEach((button) => {
  button.addEventListener("click", () => {
    const tabName = button.dataset.actionBarTab;
    if (typeof window.switchTab !== "function") return;
    window.switchTab(tabName);
    const panel = document.querySelector(`[data-action-panel="${tabName}"]`);
    if (panel) panel.scrollIntoView({ behavior: "smooth", block: "start" });
  });
});

// Only fixed Menu controls declaring a drawer toggle it; the home-page Menu link navigates to login.
document.querySelectorAll("[data-action-bar-menu]").forEach((actionButton) => {
  const menu = document.getElementById(actionButton.getAttribute("aria-controls"));
  if (!menu) return;

  if (menu.matches("details")) {
    const syncDetailsState = () => {
      actionButton.setAttribute("aria-expanded", String(menu.open));
      menu.classList.toggle("is-quick-open", menu.open);
    };
    actionButton.addEventListener("click", () => {
      menu.open = !menu.open;
      syncDetailsState();
    });
    menu.addEventListener("toggle", syncDetailsState);
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") menu.open = false;
    });
    document.addEventListener("click", (event) => {
      if (menu.open && !menu.contains(event.target) && !actionButton.contains(event.target)) {
        menu.open = false;
      }
    });
    return;
  }

  const dashboardToggle = document.querySelector("[data-mobile-menu-toggle]");
  if (dashboardToggle && menu.id === "dashboardMobileNav") {
    const setMenuOpen = (isOpen) => {
      menu.classList.toggle("is-open", isOpen);
      dashboardToggle.setAttribute("aria-expanded", String(isOpen));
      dashboardToggle.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
      actionButton.setAttribute("aria-expanded", String(isOpen));
    };
    const toggleMenu = () => setMenuOpen(!menu.classList.contains("is-open"));
    dashboardToggle.addEventListener("click", toggleMenu);
    actionButton.addEventListener("click", toggleMenu);
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") setMenuOpen(false);
    });
    document.addEventListener("click", (event) => {
      if (menu.classList.contains("is-open")
        && !menu.contains(event.target)
        && !actionButton.contains(event.target)
        && !dashboardToggle.contains(event.target)) {
        setMenuOpen(false);
      }
    });
    menu.querySelectorAll("a, button").forEach((item) => {
      item.addEventListener("click", () => setMenuOpen(false));
    });
    return;
  }

  actionButton.addEventListener("click", () => {
    menu.hidden = !menu.hidden;
    actionButton.setAttribute("aria-expanded", String(!menu.hidden));
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      menu.hidden = true;
      actionButton.setAttribute("aria-expanded", "false");
    }
  });
  document.addEventListener("click", (event) => {
    if (!menu.hidden && !menu.contains(event.target) && !actionButton.contains(event.target)) {
      menu.hidden = true;
      actionButton.setAttribute("aria-expanded", "false");
    }
  });
  menu.querySelectorAll("a, button").forEach((item) => {
    item.addEventListener("click", () => {
      menu.hidden = true;
      actionButton.setAttribute("aria-expanded", "false");
    });
  });
});

// Each toggle controls only the password input named by its aria-controls attribute.
document.querySelectorAll("[data-password-toggle]").forEach((button) => {
  button.addEventListener("click", () => {
    const input = document.getElementById(button.getAttribute("aria-controls"));
    if (!input) return;

    const showPassword = input.type === "password";
    input.type = showPassword ? "text" : "password";
    button.classList.toggle("is-visible", showPassword);
    button.setAttribute("aria-label", `${showPassword ? "Hide" : "Show"} password`);
    button.setAttribute("aria-pressed", String(showPassword));
  });
});

// Enter sends a chat message; Shift+Enter remains available for a multiline message.
document.querySelectorAll(".chat-compose textarea").forEach((input) => {
  input.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" || event.shiftKey || event.isComposing) return;
    event.preventDefault();
    input.form?.requestSubmit();
  });
});

// Shared action feedback keeps loading states and timed banners consistent on every page.
const feedbackTimers = new WeakMap();
const ctaFallbackTimers = new WeakMap();

const transitionOverlay = document.createElement("div");
transitionOverlay.className = "page-transition";
transitionOverlay.hidden = true;
transitionOverlay.setAttribute("role", "status");
transitionOverlay.setAttribute("aria-live", "polite");
const transitionLoadingLabel = t("Loading", "Loading");
transitionOverlay.innerHTML = `
  <div class="page-transition-content">
    <img src="/static/image/v%20logo.jpg" alt="Veltrix Capital" />
    <span class="page-transition-brand">Veltrix Capital</span>
    <span class="page-transition-track" aria-hidden="true"><span></span></span>
    <span class="sr-only" data-i18n="Loading">${transitionLoadingLabel}</span>
  </div>`;
document.body.appendChild(transitionOverlay);
window.showPageTransition = () => { transitionOverlay.hidden = false; };
window.hidePageTransition = () => { transitionOverlay.hidden = true; };

if (!document.getElementById("sharedActionFeedbackStyles")) {
  const style = document.createElement("style");
  style.id = "sharedActionFeedbackStyles";
  style.textContent = `
    .button-spinner {
      display: inline-block;
      width: 0.9rem;
      height: 0.9rem;
      margin-right: 0.55rem;
      border: 2px solid currentColor;
      border-top-color: transparent;
      border-radius: 50%;
      vertical-align: -0.12rem;
      animation: shared-button-spin 0.7s linear infinite;
    }
    @keyframes shared-button-spin { to { transform: rotate(360deg); } }
    button[aria-busy="true"] { cursor: wait; opacity: 0.85; }
    a[aria-busy="true"] { cursor: wait; pointer-events: none; }
  `;
  document.head.appendChild(style);
}

// Preserve markup, classes, pointer behavior, and disabled state so loading controls can be restored exactly.
window.setButtonLoading = (button, isLoading, loadingText) => {
  if (!button) return;

  if (isLoading) {
    if (button.dataset.loadingOriginalHtml === undefined) {
      button.dataset.loadingOriginalHtml = button.innerHTML;
      button.dataset.loadingOriginalDisabled = String(button.disabled === true);
      button.dataset.loadingOriginalClassName = button.className;
      button.dataset.loadingOriginalPointerEvents = button.style.pointerEvents;
    }
    if (button.tagName === "BUTTON") button.disabled = true;
    button.classList.add("is-loading");
    button.setAttribute("aria-busy", "true");
    if (button.tagName === "A") button.setAttribute("aria-disabled", "true");

    const spinner = document.createElement("span");
    spinner.className = "button-spinner";
    spinner.setAttribute("aria-hidden", "true");
    const loadingKey = loadingText || "Loading...";
    const loadingLabel = document.createElement("span");
    if (isHomePage) loadingLabel.dataset.i18n = loadingKey;
    loadingLabel.textContent = t(loadingKey, loadingKey);
    button.replaceChildren(spinner, loadingLabel);
    return;
  }

  const fallbackTimer = ctaFallbackTimers.get(button);
  if (fallbackTimer) window.clearTimeout(fallbackTimer);
  ctaFallbackTimers.delete(button);

  const originalHtml = button.dataset.loadingOriginalHtml ?? button.dataset.originalHtml;
  if (originalHtml !== undefined) {
    button.innerHTML = originalHtml;
  }
  if (button.tagName === "BUTTON") {
    const originalDisabled = button.dataset.loadingOriginalDisabled
      ?? button.dataset.originalDisabled;
    button.disabled = originalDisabled === "true";
  }
  if (button.dataset.loadingOriginalClassName !== undefined) {
    button.className = button.dataset.loadingOriginalClassName;
  } else {
    button.classList.remove("is-loading", "loading", "is-disabled", "disabled");
  }
  if (button.dataset.loadingOriginalPointerEvents !== undefined) {
    button.style.pointerEvents = button.dataset.loadingOriginalPointerEvents;
  } else {
    button.style.removeProperty("pointer-events");
  }
  delete button.dataset.loadingOriginalHtml;
  delete button.dataset.loadingOriginalDisabled;
  delete button.dataset.loadingOriginalClassName;
  delete button.dataset.loadingOriginalPointerEvents;
  button.removeAttribute("aria-busy");
  button.removeAttribute("aria-disabled");
};

// Display a typed banner and replace its timer whenever a newer message is shown.
window.showStatusMessage = (element, message, type, autoHideMs = 4500) => {
  if (!element) return;
  const previousTimer = feedbackTimers.get(element);
  if (previousTimer) window.clearTimeout(previousTimer);

  const isStatusMessage = element.classList.contains("status-msg");
  const baseClass = isStatusMessage ? "status-msg" : "feedback";
  const visibleType = isStatusMessage
    ? (type === "ok" ? "success" : type === "err" ? "error" : type)
    : (type === "success" ? "ok" : type === "error" ? "err" : type);
  const messageKey = typeof message === "string" ? message : String(message ?? "");
  element.className = `${baseClass} ${visibleType}`;
  if (!isAdminPage) element.dataset.i18n = messageKey;
  element.textContent = t(messageKey, messageKey, {}, activeLanguage);

  if (autoHideMs > 0) {
    const timer = window.setTimeout(() => {
      element.className = baseClass;
      element.textContent = "";
      feedbackTimers.delete(element);
    }, autoHideMs);
    feedbackTimers.set(element, timer);
  }
};

// Clearing a banner also cancels its pending hide callback before its element is reused.
window.clearStatusMessage = (element) => {
  if (!element) return;
  const timer = feedbackTimers.get(element);
  if (timer) window.clearTimeout(timer);
  feedbackTimers.delete(element);
  element.className = element.classList.contains("status-msg") ? "status-msg" : "feedback";
  element.textContent = "";
};

// Keep every desktop, mobile, and latest-alert unread badge synchronized from one count.
window.setUnreadAlertCount = (count) => {
  const parsedCount = Number(count);
  const displayCount = Number.isFinite(parsedCount)
    ? String(Math.max(0, Math.floor(parsedCount)))
    : "0";
  document.querySelectorAll(".unread-count").forEach((badge) => {
    badge.textContent = displayCount;
  });
};

// Retain the auth helper names as backwards-compatible aliases to the shared implementation.
window.setAuthButtonLoading = (button, message) => window.setButtonLoading(button, true, message);
window.restoreAuthButton = (button) => window.setButtonLoading(button, false);

// Show immediate feedback on in-app CTA links while the browser starts their navigation.
document.querySelectorAll("a[href]").forEach((link) => {
  link.addEventListener("click", (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey
      || event.shiftKey || event.altKey || link.target || link.hasAttribute("download")) return;
    const destination = new URL(link.href, window.location.href);
    if (destination.origin !== window.location.origin || destination.hash) return;
    if (link.getAttribute("aria-busy") === "true") return;
    const isAuthPageTransition = /\/(?:login|register)\.html$/.test(destination.pathname);
    if (isAuthPageTransition) {
      window.showPageTransition();
      if (!link.matches(".btn")) return;
    }
    if (!link.matches(".btn")) return;
    if (link.dataset.loadingOriginalHtml === undefined) {
      link.dataset.originalHtml = link.innerHTML;
    }
    window.setButtonLoading(link, true, "Opening...");
    // If a click does not complete navigation, remove its spinner instead of leaving it stuck.
    const fallbackTimer = window.setTimeout(() => {
      window.setButtonLoading(link, false);
    }, 4000);
    ctaFallbackTimers.set(link, fallbackTimer);
  });
});

// pageshow runs on both normal loads and bfcache restores, clearing stale CTA loading states on Back.
function restoreLoadingActionStates() {
  document.querySelectorAll(
    "[data-original-html], [data-loading-original-html], [aria-busy=\"true\"]",
  ).forEach((button) => {
    window.setButtonLoading(button, false);
  });
}

window.addEventListener("pageshow", restoreLoadingActionStates);

// Restore actions when a tab becomes visible again, including mobile browser Back/Forward returns.
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") {
    restoreLoadingActionStates();
  }
});

// Dashboard profit advances only after each approved deposit completes another 24-hour period.
const dashboardProfitElement = document.getElementById("statProfit");
if (dashboardProfitElement) {
  window.dashboardLiveProfitState = {
    baseProfit: 0,
    deposits: [],
    profitTiming: null,
  };

  window.refreshDashboardLiveProfit = (baseProfit, deposits, profitTiming) => {
    const parsedBase = Number(baseProfit);
    window.dashboardLiveProfitState.baseProfit = Number.isFinite(parsedBase) ? parsedBase : 0;
    window.dashboardLiveProfitState.deposits = Array.isArray(deposits) ? deposits : [];
    window.dashboardLiveProfitState.profitTiming = profitTiming || null;
    window.updateDashboardLiveProfit();
  };

  window.updateDashboardLiveProfit = () => {
    const state = window.dashboardLiveProfitState;
    const nowMs = Date.now();
    let liveProfit = 0;

    // Keep browser rendering consistent with the server's whole-day accrual calculation.
    state.deposits.forEach((deposit) => {
      if (deposit.status !== "Approved" || !deposit.approved_at) return;
      const amount = Number(deposit.amount);
      const dailyRate = Number(deposit.daily_rate);
      const approvedMs = Date.parse(deposit.approved_at);
      if (!Number.isFinite(amount) || !Number.isFinite(dailyRate)
        || !Number.isFinite(approvedMs)) return;
      const completedDays = Math.max(0, Math.floor((nowMs - approvedMs) / 86400000));
      liveProfit += amount * dailyRate * completedDays;
    });

    const total = state.baseProfit + liveProfit;
    dashboardProfitElement.textContent = `$${total.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

    const liveSubtext = document.getElementById("statLockStatus");
    if (liveSubtext) {
      window.setTranslatedText(
        liveSubtext,
        liveProfit > 0 ? "Profit posts every 24 hours from approval" : "No approved deposit profit yet",
      );
    }
    if (typeof window.updateActivePlanCountdowns === "function") {
      window.updateActivePlanCountdowns(nowMs);
    }
  };

  window.setInterval(window.updateDashboardLiveProfit, 1000);

  // Retry dashboard refreshes in the background without interrupting the last valid display.
  const scheduleDashboardRefresh = () => window.setTimeout(() => {
    if (typeof window.loadDashboardSummary === "function") {
      Promise.resolve(window.loadDashboardSummary()).finally(scheduleDashboardRefresh);
    } else {
      scheduleDashboardRefresh();
    }
  }, 30000);
  scheduleDashboardRefresh();
}

// Admin panel state and all displayed records come from the protected database overview API.
const adminGate = document.getElementById("adminGate");
if (adminGate) {
  const adminStorageKey = "veltrix_admin_passcode";
  const gateFeedback = document.getElementById("gateFeedback");
  const lockAdminButton = document.getElementById("lockAdminButton");
  const currencyFormatter = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  });

  // Route every admin banner through the shared auto-dismiss status helper.
  function showAdminFeedback(element, message, isError) {
    window.showStatusMessage(element, message, isError ? "error" : "success");
  }

  function formatAdminMoney(value) {
    const amount = Number(value);
    return currencyFormatter.format(Number.isFinite(amount) ? amount : 0);
  }

  // Format stored numeric strings without converting them through floating-point arithmetic.
  function formatAdminCryptoAmount(value, symbol) {
    const precision = { USDT: 2, BTC: 8, ETH: 6 }[symbol];
    if (value == null || !precision) return "";
    const rawAmount = String(value);
    if (!/^\d+(?:\.\d+)?$/.test(rawAmount)) return "";
    const [whole, fraction = ""] = rawAmount.split(".");
    return `${whole}.${fraction.padEnd(precision, "0").slice(0, precision)} ${symbol}`;
  }

  async function adminRequest(url, options) {
    const passcode = sessionStorage.getItem(adminStorageKey);
    if (!passcode) {
      throw new Error("Admin panel is locked. Enter the passcode to continue.");
    }

    const requestOptions = options || {};
    const headers = new Headers(requestOptions.headers || {});
    headers.set("X-Admin-Passcode", passcode);
    if (requestOptions.body && !headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }

    const response = await fetch(url, {
      ...requestOptions,
      headers,
      credentials: "same-origin",
    });
    let result;
    try {
      result = await response.json();
    } catch (error) {
      throw new Error("The server returned an invalid response.");
    }
    if (!response.ok) {
      if (response.status === 401) {
        sessionStorage.removeItem(adminStorageKey);
        adminGate.style.display = "grid";
        lockAdminButton.hidden = true;
      }
      throw new Error(result.error || "Admin request failed.");
    }
    return result;
  }

  function appendTextCell(row, value, className) {
    const cell = document.createElement("td");
    if (className) cell.className = className;
    cell.textContent = value == null ? "" : String(value);
    row.appendChild(cell);
    return cell;
  }

  function renderAdminUsers(users) {
    const directory = document.getElementById("usersDirectoryBody");
    const userSelect = document.getElementById("targetUser");
    directory.replaceChildren();
    userSelect.replaceChildren();

    if (users.length === 0) {
      const emptyRow = document.createElement("tr");
      const emptyCell = appendTextCell(emptyRow, "No registered investors yet");
      emptyCell.colSpan = 7;
      directory.appendChild(emptyRow);
      const emptyOption = document.createElement("option");
      emptyOption.value = "";
      emptyOption.textContent = "No registered investors yet";
      userSelect.appendChild(emptyOption);
      userSelect.disabled = true;
      return;
    }

    userSelect.disabled = false;
    users.forEach((user) => {
      const option = document.createElement("option");
      option.value = String(user.id);
      option.textContent = `${user.full_name} (${user.active_tier || "None"} — ${formatAdminMoney(user.available_balance)})`;
      userSelect.appendChild(option);

      const row = document.createElement("tr");
      const investorCell = document.createElement("td");
      const name = document.createElement("strong");
      name.textContent = user.full_name || "";
      const email = document.createElement("span");
      email.style.cssText = "color:#94a3b8;font-size:0.8rem;";
      email.textContent = user.email || "";
      investorCell.append(name, document.createElement("br"), email);
      row.appendChild(investorCell);

      appendTextCell(row, user.country || "");
      const planCell = document.createElement("td");
      const plan = document.createElement("span");
      plan.className = user.active_tier === "VIP"
        ? "text-gold"
        : user.active_tier === "Standard"
          ? "text-cyan"
          : "text-emerald";
      const activeTier = user.active_tier || "None";
      const dailyRate = Number(user.daily_rate || 0) * 100;
      plan.textContent = activeTier === "None" ? "None" : `${activeTier} (${dailyRate.toFixed(3)}%)`;
      planCell.appendChild(plan);
      row.appendChild(planCell);

      appendTextCell(row, formatAdminMoney(user.available_balance));
      appendTextCell(row, formatAdminMoney(user.accumulated_profit));
      const lockDays = Number(user.lock_days || 0);
      appendTextCell(row, lockDays > 0 ? `${lockDays} day${lockDays === 1 ? "" : "s"}` : "No active lock");

      const actionCell = document.createElement("td");
      const deleteButton = document.createElement("button");
      deleteButton.type = "button";
      deleteButton.className = "btn btn-danger btn-sm";
      deleteButton.textContent = "Delete";
      deleteButton.addEventListener("click", async () => {
        if (!window.confirm("Permanently delete this investor and all their records?")) return;
        window.setButtonLoading(deleteButton, true, "Deleting...");
        try {
          await adminRequest(`/api/admin/users/${encodeURIComponent(user.id)}`, { method: "DELETE" });
          showAdminFeedback(
            document.getElementById("directoryFeedback"),
            "Investor and related records permanently deleted.",
            false,
          );
          await loadAdminOverview();
        } catch (error) {
          showAdminFeedback(document.getElementById("directoryFeedback"), error.message, true);
        } finally {
          window.setButtonLoading(deleteButton, false);
        }
      });
      actionCell.appendChild(deleteButton);
      row.appendChild(actionCell);
      directory.appendChild(row);
    });
  }

  function openReceiptModal(deposit) {
    const body = document.getElementById("receiptModalBody");
    body.replaceChildren();
    [
      ["Investor", deposit.full_name],
      ["Email", deposit.email],
      ["Amount Sent", formatAdminMoney(deposit.amount)],
      ["Exact Crypto Amount", formatAdminCryptoAmount(deposit.crypto_amount, deposit.crypto_symbol) || "Not recorded"],
      ["Matched Plan", `${deposit.tier_name} (${(Number(deposit.daily_rate || 0) * 100).toFixed(3)}%)`],
      ["Network", deposit.crypto_network],
      ["Transaction Reference", deposit.tx_reference],
      ["Receipt File", deposit.receipt_filename],
    ].forEach(([label, value]) => {
      const paragraph = document.createElement("p");
      paragraph.style.marginBottom = "0.4rem";
      const heading = document.createElement("strong");
      heading.textContent = `${label}: `;
      paragraph.append(heading, document.createTextNode(value == null ? "" : String(value)));
      body.appendChild(paragraph);
    });

    // Display only common raster image DataURLs; all record text is inserted as text, not HTML.
    if (typeof deposit.receipt_data === "string"
      && /^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(deposit.receipt_data)) {
      const image = document.createElement("img");
      image.src = deposit.receipt_data;
      image.alt = "Submitted deposit receipt";
      image.style.cssText = "display:block;max-width:100%;max-height:360px;margin-top:1rem;";
      body.appendChild(image);
    }
    document.getElementById("receiptModal").classList.add("open");
  }

  function renderAdminDeposits(deposits) {
    const tableBody = document.getElementById("depositsTableBody");
    tableBody.replaceChildren();
    if (deposits.length === 0) {
      const emptyRow = document.createElement("tr");
      const emptyCell = appendTextCell(emptyRow, "No pending deposit receipts");
      emptyCell.colSpan = 8;
      tableBody.appendChild(emptyRow);
      return;
    }

    deposits.forEach((deposit) => {
      const row = document.createElement("tr");
      const investorCell = document.createElement("td");
      const investorName = document.createElement("strong");
      investorName.textContent = deposit.full_name || "";
      const investorEmail = document.createElement("span");
      investorEmail.style.cssText = "color:#94a3b8;font-size:0.8rem;";
      investorEmail.textContent = deposit.email || "";
      investorCell.append(investorName, document.createElement("br"), investorEmail);
      row.appendChild(investorCell);
      appendTextCell(row, deposit.source_type || "plan");
      const amountCell = appendTextCell(row, formatAdminMoney(deposit.amount));
      const cryptoAmount = formatAdminCryptoAmount(deposit.crypto_amount, deposit.crypto_symbol);
      if (cryptoAmount) {
        const cryptoLine = document.createElement("span");
        cryptoLine.style.cssText = "display:block;color:#94a3b8;font-size:0.78rem;";
        cryptoLine.textContent = cryptoAmount;
        amountCell.appendChild(cryptoLine);
      }
      appendTextCell(
        row,
        `${deposit.tier_name} (${(Number(deposit.daily_rate || 0) * 100).toFixed(3)}% • ${Number(deposit.lock_days || 0)}d lock)`,
      );
      const networkCell = document.createElement("td");
      const networkName = document.createElement("span");
      networkName.textContent = deposit.crypto_network || "";
      const transactionRef = document.createElement("code");
      transactionRef.style.cssText =
        "display:block;max-width:100%;font-size:0.78rem;color:#94a3b8;overflow-wrap:anywhere;word-break:break-word;";
      transactionRef.textContent = deposit.tx_reference || "";
      networkCell.append(networkName, transactionRef);
      row.appendChild(networkCell);

      const receiptCell = document.createElement("td");
      const receiptButton = document.createElement("button");
      receiptButton.type = "button";
      receiptButton.className = "btn btn-outline btn-sm";
      receiptButton.textContent = deposit.receipt_filename ? "View Receipt" : "Receipt Details";
      receiptButton.addEventListener("click", () => openReceiptModal(deposit));
      receiptCell.appendChild(receiptButton);
      row.appendChild(receiptCell);

      const statusCell = document.createElement("td");
      const status = document.createElement("span");
      status.className = "status-badge status-pending";
      status.textContent = deposit.status || "Pending";
      statusCell.appendChild(status);
      row.appendChild(statusCell);

      const actionsCell = document.createElement("td");
      const actionGroup = document.createElement("div");
      actionGroup.className = "action-group";
      ["Approved", "Rejected"].forEach((decision) => {
        const actionButton = document.createElement("button");
        actionButton.type = "button";
        actionButton.className = `btn ${decision === "Approved" ? "btn-primary" : "btn-danger"} btn-sm`;
        actionButton.textContent = decision === "Approved" ? "Approve" : "Reject";
        actionButton.addEventListener("click", async () => {
          window.setButtonLoading(actionButton, true, decision === "Approved" ? "Approving..." : "Rejecting...");
          try {
            await adminRequest(`/api/admin/deposits/${encodeURIComponent(deposit.id)}/review`, {
              method: "POST",
              body: JSON.stringify({ decision }),
            });
            showAdminFeedback(
              document.getElementById("depositFeedback"),
              `Deposit ${decision.toLowerCase()} successfully.`,
              false,
            );
            await loadAdminOverview();
          } catch (error) {
            showAdminFeedback(document.getElementById("depositFeedback"), error.message, true);
          } finally {
            window.setButtonLoading(actionButton, false);
          }
        });
        actionGroup.appendChild(actionButton);
      });
      actionsCell.appendChild(actionGroup);
      row.appendChild(actionsCell);
      tableBody.appendChild(row);
    });
  }

  // Render only pending requests and make each admin decision explicit and auditable.
  function renderAdminWithdrawals(withdrawals) {
    const tableBody = document.getElementById("withdrawalsTableBody");
    tableBody.replaceChildren();
    if (withdrawals.length === 0) {
      const row = document.createElement("tr");
      const cell = appendTextCell(row, "No pending withdrawal requests");
      cell.colSpan = 8;
      tableBody.appendChild(row);
      return;
    }

    withdrawals.forEach((withdrawal) => {
      const row = document.createElement("tr");
      const investorCell = document.createElement("td");
      const name = document.createElement("strong");
      name.textContent = withdrawal.full_name || "";
      const email = document.createElement("span");
      email.style.cssText = "color:#94a3b8;font-size:0.8rem;";
      email.textContent = withdrawal.email || "";
      investorCell.append(name, document.createElement("br"), email);
      row.appendChild(investorCell);
      appendTextCell(row, formatAdminMoney(withdrawal.amount));
      appendTextCell(row, withdrawal.source_type || "plan");
      appendTextCell(
        row,
        withdrawal.source_type === "plan" ? withdrawal.tier_name || "Legacy plan" : "—",
      );
      appendTextCell(row, withdrawal.wallet_address || "");
      const requestedAt = withdrawal.created_at ? new Date(withdrawal.created_at) : null;
      appendTextCell(
        row,
        requestedAt && !Number.isNaN(requestedAt.getTime()) ? requestedAt.toLocaleString() : "—",
      );
      const statusCell = document.createElement("td");
      const status = document.createElement("span");
      status.className = "status-badge status-pending";
      status.textContent = withdrawal.status || "Pending";
      statusCell.appendChild(status);
      row.appendChild(statusCell);

      const actionsCell = document.createElement("td");
      const actionGroup = document.createElement("div");
      actionGroup.className = "action-group";
      ["Approved", "Rejected"].forEach((decision) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = `btn ${decision === "Approved" ? "btn-primary" : "btn-danger"} btn-sm`;
        button.textContent = decision === "Approved" ? "Approve" : "Reject";
        button.addEventListener("click", async () => {
          window.setButtonLoading(button, true, decision === "Approved" ? "Approving..." : "Rejecting...");
          try {
            await adminRequest(`/api/admin/withdrawals/${encodeURIComponent(withdrawal.id)}/review`, {
              method: "POST",
              body: JSON.stringify({ decision }),
            });
            showAdminFeedback(
              document.getElementById("withdrawalFeedback"),
              `Withdrawal ${decision.toLowerCase()} successfully.`,
              false,
            );
            await loadAdminOverview();
          } catch (error) {
            showAdminFeedback(document.getElementById("withdrawalFeedback"), error.message, true);
          } finally {
            window.setButtonLoading(button, false);
          }
        });
        actionGroup.appendChild(button);
      });
      actionsCell.appendChild(actionGroup);
      row.appendChild(actionsCell);
      tableBody.appendChild(row);
    });
  }

  let selectedSupportUserId = null;
  let supportChatRequestInProgress = false;
  let supportConversationsRequestInProgress = false;
  let currentSupportConversations = [];

  function renderAdminSupportThreads(threads) {
    currentSupportConversations = threads;
    const list = document.getElementById("adminSupportThreads");
    const selectedId = selectedSupportUserId;
    list.replaceChildren();
    if (threads.length === 0) {
      const empty = document.createElement("p");
      empty.className = "chat-empty";
      empty.textContent = "No support conversations yet.";
      list.append(empty);
      return;
    }

    threads.forEach((thread) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "support-thread-button";
      button.setAttribute("aria-current", String(Number(thread.user_id) === Number(selectedId)));
      const heading = document.createElement("span");
      heading.className = "support-thread-heading";
      const name = document.createElement("strong");
      name.textContent = thread.full_name || "Investor";
      heading.append(name);
      const unreadCount = Number(thread.unread_count) || 0;
      if (unreadCount > 0) {
        const unreadBadge = document.createElement("span");
        unreadBadge.className = "support-unread-badge";
        unreadBadge.textContent = String(unreadCount);
        unreadBadge.setAttribute("aria-label", `${unreadCount} unread messages`);
        heading.append(unreadBadge);
      }

      const preview = document.createElement("span");
      preview.className = "support-thread-preview";
      preview.textContent = thread.last_message || "No messages yet.";
      const timestamp = document.createElement("time");
      timestamp.className = "support-thread-timestamp";
      const lastMessageAt = thread.last_message_at ? new Date(thread.last_message_at) : null;
      timestamp.textContent = lastMessageAt && !Number.isNaN(lastMessageAt.getTime())
        ? lastMessageAt.toLocaleString()
        : "Recent conversation";
      button.append(heading, preview, timestamp);
      button.addEventListener("click", () => {
        selectedSupportUserId = Number(thread.user_id);
        renderAdminSupportThreads(currentSupportConversations);
        loadAdminSupportMessages(selectedSupportUserId);
      });
      list.append(button);
    });
  }

  function renderAdminSupportMessages(messages) {
    const list = document.getElementById("adminSupportMessages");
    list.replaceChildren();
    if (!messages.length) {
      const empty = document.createElement("p");
      empty.className = "chat-empty";
      empty.textContent = "No messages in this conversation yet.";
      list.append(empty);
      return;
    }

    messages.forEach((message) => {
      const bubble = document.createElement("article");
      bubble.className = `chat-message ${message.sender_role === "admin" ? "admin" : "investor"}`;
      const content = document.createElement("div");
      content.textContent = message.message || "";
      const time = document.createElement("time");
      const sentAt = message.created_at ? new Date(message.created_at) : null;
      time.textContent = `${message.sender_role === "admin" ? "Support" : "Investor"} · ${
        sentAt && !Number.isNaN(sentAt.getTime()) ? sentAt.toLocaleString() : ""
      }`;
      const deleteButton = document.createElement("button");
      deleteButton.type = "button";
      deleteButton.className = "btn btn-danger btn-sm";
      deleteButton.textContent = "Delete message";
      deleteButton.setAttribute("aria-label", "Delete this support message");
      deleteButton.addEventListener("click", async () => {
        if (!selectedSupportUserId || !window.confirm("Delete this support message?")) return;
        try {
          await adminRequest(
            `/api/admin/support/messages/${encodeURIComponent(selectedSupportUserId)}/${encodeURIComponent(message.id)}`,
            { method: "DELETE" },
          );
          await loadAdminSupportMessages(selectedSupportUserId);
          await loadAdminSupportConversations({ silent: true });
        } catch (error) {
          document.getElementById("adminSupportStatus").textContent =
            error.message || "Unable to delete support message.";
        }
      });
      bubble.append(content, time, deleteButton);
      list.append(bubble);
    });
    list.scrollTop = list.scrollHeight;
  }

  async function loadAdminSupportMessages(userId, options) {
    if (!userId || supportChatRequestInProgress) return;
    supportChatRequestInProgress = true;
    const status = document.getElementById("adminSupportStatus");
    try {
      const result = await adminRequest(
        `/api/admin/support/messages/${encodeURIComponent(userId)}`,
        { method: "GET", cache: "no-store" },
      );
      if (!result.user || !Array.isArray(result.messages)) {
        throw new Error("The support conversation response is incomplete.");
      }
      document.getElementById("adminSupportTitle").textContent =
        `${result.user.full_name || "Investor"} · ${result.user.email || ""}`;
      document.getElementById("adminSupportReply").disabled = false;
      document.querySelector("#adminSupportReplyForm button[type='submit']").disabled = false;
      renderAdminSupportMessages(result.messages);
      status.textContent = "Live updates refresh automatically every few seconds.";
      await loadAdminSupportConversations({ silent: true });
    } catch (error) {
      console.error("Unable to load admin support conversation:", error);
      if (!options || !options.silent) status.textContent = error.message || "Unable to load conversation.";
    } finally {
      supportChatRequestInProgress = false;
    }
  }

  async function loadAdminSupportConversations(options) {
    if (supportConversationsRequestInProgress) return;
    supportConversationsRequestInProgress = true;
    try {
      const result = await adminRequest("/api/admin/support/conversations", {
        method: "GET",
        cache: "no-store",
      });
      if (!Array.isArray(result.conversations)) {
        throw new Error("The support conversation list is incomplete.");
      }
      currentSupportConversations = result.conversations;
      renderAdminSupportThreads(currentSupportConversations);
    } catch (error) {
      console.error("Unable to refresh admin support conversations:", error);
      if (!options || !options.silent) {
        document.getElementById("adminSupportStatus").textContent =
          error.message || "Unable to load support conversations.";
      }
    } finally {
      supportConversationsRequestInProgress = false;
    }
  }

  function showAdminView(viewName) {
    const isSupport = viewName === "support";
    const activeSection = isSupport ? "support" : (
      ["deposits", "withdrawals", "wallets", "balance"].includes(viewName) ? viewName : "deposits"
    );
    document.getElementById("adminOverviewView").hidden = isSupport;
    document.getElementById("adminSupportView").hidden = !isSupport;
    document.querySelectorAll("[data-admin-section]").forEach((section) => {
      section.hidden = section.dataset.adminSection !== activeSection;
    });
    document.querySelectorAll("[data-admin-tab]").forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.adminTab === activeSection));
    });
    if (isSupport) {
      loadAdminSupportConversations();
      if (selectedSupportUserId) loadAdminSupportMessages(selectedSupportUserId);
    }
  }

  document.querySelectorAll("[data-admin-tab]").forEach((button) => {
    button.addEventListener("click", () => showAdminView(button.dataset.adminTab));
  });

  // The admin menu and fixed Support action switch between the overview and chat inbox.
  document.querySelectorAll("[data-admin-show-view]").forEach((button) => {
    button.addEventListener("click", () => {
      showAdminView(button.dataset.adminShowView);
      const menu = document.getElementById("adminQuickMenu");
      if (menu) menu.hidden = true;
      const menuButton = document.querySelector('[data-action-bar-menu][aria-controls="adminQuickMenu"]');
      if (menuButton) menuButton.setAttribute("aria-expanded", "false");
    });
  });

  function renderAdminOverview(data) {
    if (!Array.isArray(data.users) || !Array.isArray(data.deposits)
      || !Array.isArray(data.withdrawals) || !Array.isArray(data.support_threads)
      || !data.wallets || !data.stats) {
      throw new Error("The admin overview response is incomplete.");
    }

    document.getElementById("statUsers").textContent = String(data.stats.total_investors || 0);
    document.getElementById("statPendingDeposits").textContent = String(data.stats.pending_deposits || 0);
    document.getElementById("statTotalCapital").textContent = formatAdminMoney(data.stats.total_active_capital);
    document.getElementById("statAlertsSent").textContent = String(data.stats.alerts_sent_today || 0);

    renderAdminDeposits(data.deposits);
    renderAdminWithdrawals(data.withdrawals);
    renderAdminSupportThreads(data.support_threads);
    renderAdminUsers(data.users);
    document.getElementById("cfgUsdt").value = data.wallets["USDT (TRC20)"] || "";
    document.getElementById("cfgBtc").value = data.wallets["Bitcoin (BTC)"] || "";
    document.getElementById("cfgEth").value = data.wallets["Ethereum (ERC20)"] || "";
    showAdminView("deposits");
  }

  function renderAdminActivity(activities) {
    const feed = document.getElementById("adminActivityFeed");
    feed.replaceChildren();
    if (!activities.length) {
      const empty = document.createElement("li");
      empty.className = "chat-empty";
      empty.textContent = "No investor activity recorded yet.";
      feed.append(empty);
      return;
    }
    activities.forEach((activity) => {
      const item = document.createElement("li");
      item.textContent = activity.message || activity.event_type || "Investor activity";
      const time = document.createElement("time");
      const createdAt = activity.created_at ? new Date(activity.created_at) : null;
      time.textContent = createdAt && !Number.isNaN(createdAt.getTime())
        ? createdAt.toLocaleString()
        : "";
      item.append(time);
      feed.append(item);
    });
  }

  async function loadAdminActivity(options) {
    try {
      const result = await adminRequest("/api/admin/activity", { method: "GET", cache: "no-store" });
      if (!Array.isArray(result.activities)) throw new Error("The activity feed response is incomplete.");
      renderAdminActivity(result.activities);
    } catch (error) {
      if (!options || !options.silent) {
        showAdminFeedback(document.getElementById("gateFeedback"), error.message, true);
      }
    }
  }

  async function loadAdminOverview() {
    const overview = await adminRequest("/api/admin/overview", { method: "GET" });
    renderAdminOverview(overview);
    adminGate.style.display = "none";
    lockAdminButton.hidden = false;
    await loadAdminSupportConversations({ silent: true });
    await loadAdminActivity({ silent: true });
  }

  document.getElementById("gateForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const passcode = document.getElementById("adminPassInput").value.trim();
    const submitButton = event.currentTarget.querySelector('button[type="submit"]');
    window.setButtonLoading(submitButton, true, "Verifying...");
    window.clearStatusMessage(gateFeedback);
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ passcode }),
      });
      let result;
      try {
        result = await response.json();
      } catch (error) {
        throw new Error("The server returned an invalid response.");
      }
      if (!response.ok) throw new Error(result.error || "Invalid admin passcode.");

      // Only a passcode accepted by the backend is persisted for this browser tab.
      sessionStorage.setItem(adminStorageKey, passcode);
      await loadAdminOverview();
    } catch (error) {
      showAdminFeedback(gateFeedback, error.message, true);
    } finally {
      window.setButtonLoading(submitButton, false);
    }
  });

  lockAdminButton.addEventListener("click", () => {
    sessionStorage.removeItem(adminStorageKey);
    document.getElementById("adminPassInput").value = "";
    window.clearStatusMessage(gateFeedback);
    lockAdminButton.hidden = true;
    adminGate.style.display = "grid";
  });

  document.getElementById("balanceEditForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const feedback = document.getElementById("balanceFeedback");
    const userId = document.getElementById("targetUser").value;
    const amount = Number(document.getElementById("editAmount").value);
    if (!userId) {
      showAdminFeedback(feedback, "Select a registered investor first.", true);
      return;
    }
    if (!Number.isFinite(amount) || amount < 0) {
      showAdminFeedback(feedback, "Please enter a valid dollar amount.", true);
      return;
    }

    const submitButton = event.currentTarget.querySelector('button[type="submit"]');
    window.setButtonLoading(submitButton, true, "Updating Balance...");
    try {
      const result = await adminRequest(`/api/admin/users/${encodeURIComponent(userId)}/balance`, {
        method: "POST",
        body: JSON.stringify({
          field: document.getElementById("balanceField").value,
          action: document.getElementById("editAction").value,
          amount,
          alert_message: document.getElementById("alertMessage").value.trim(),
        }),
      });
      showAdminFeedback(feedback, result.message || "Investor balance updated.", false);
      await loadAdminOverview();
      document.getElementById("editAmount").value = "";
      document.getElementById("alertMessage").value = "";
    } catch (error) {
      showAdminFeedback(feedback, error.message, true);
    } finally {
      window.setButtonLoading(submitButton, false);
    }
  });

  document.getElementById("walletSettingsForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const feedback = document.getElementById("walletFeedback");
    const submitButton = event.currentTarget.querySelector('button[type="submit"]');
    window.setButtonLoading(submitButton, true, "Saving Wallets...");
    try {
      const result = await adminRequest("/api/admin/wallets", {
        method: "POST",
        body: JSON.stringify({
          "USDT (TRC20)": document.getElementById("cfgUsdt").value.trim(),
          "Bitcoin (BTC)": document.getElementById("cfgBtc").value.trim(),
          "Ethereum (ERC20)": document.getElementById("cfgEth").value.trim(),
        }),
      });
      showAdminFeedback(feedback, result.message || "Platform wallet addresses saved.", false);
      await loadAdminOverview();
    } catch (error) {
      showAdminFeedback(feedback, error.message, true);
    } finally {
      window.setButtonLoading(submitButton, false);
    }
  });

  document.getElementById("adminSupportReplyForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const input = document.getElementById("adminSupportReply");
    const message = input.value.trim();
    const button = event.currentTarget.querySelector('button[type="submit"]');
    if (!selectedSupportUserId || !message) return;

    window.setButtonLoading(button, true, "Sending...");
    try {
      await adminRequest(
        `/api/admin/support/messages/${encodeURIComponent(selectedSupportUserId)}`,
        { method: "POST", body: JSON.stringify({ message }) },
      );
      input.value = "";
      await loadAdminSupportMessages(selectedSupportUserId);
      await loadAdminSupportConversations({ silent: true });
    } catch (error) {
      document.getElementById("adminSupportStatus").textContent =
        error.message || "Unable to send support reply.";
    } finally {
      window.setButtonLoading(button, false);
    }
  });

  window.setInterval(() => {
    if (!lockAdminButton.hidden) loadAdminActivity({ silent: true });
    const supportView = document.getElementById("adminSupportView");
    if (!supportView.hidden && !lockAdminButton.hidden) {
      loadAdminSupportConversations({ silent: true });
      if (selectedSupportUserId) {
        loadAdminSupportMessages(selectedSupportUserId, { silent: true });
      }
    }
  }, 4000);

  document.getElementById("receiptModal").addEventListener("click", (event) => {
    if (event.target.id === "receiptModal") {
      event.currentTarget.classList.remove("open");
    }
  });
  window.closeReceiptModal = () => document.getElementById("receiptModal").classList.remove("open");

  // A saved passcode is revalidated by fetching protected overview data on every page load.
  if (sessionStorage.getItem(adminStorageKey)) {
    loadAdminOverview().catch((error) => {
      showAdminFeedback(gateFeedback, error.message, true);
    });
  }
}
})();
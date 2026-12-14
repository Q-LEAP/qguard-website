/*
 * Prototype: interactive product demo in the home hero.
 * A hand-built replica of the Q-Guard interface driven by sample data ("BankApp" demo).
 * It contains no Q-Guard application code and makes no network request.
 * A short guided tour plays first; any real click hands control to the visitor.
 */
(function () {
  "use strict";

  const demoRoot = document.querySelector("[data-qgd]");
  if (!demoRoot) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const appWidth = 1280;
  const stepDuration = 700; // one executed step in a demo test run

  /* ---------- Sample data ---------- */

  const engines = ["Playwright (TypeScript)", "Selenium (Java)", "Selenium (C#)", "Selenium (Python)", "Selenium (JavaScript)", "Robot Framework"];

  // A thumbnail is a tiny form: fields, then a button. "hit" marks the element the action used.
  const signUpForm = ["field", "field", "field", "field", "field", "btn"];
  const transferForm = ["field", "field", "field", "btn"];

  const patternGroups = [
    { id: 1, name: "Register User", folder: "Before login", patterns: 29, sessions: 41, testCases: 1, form: signUpForm,
      steps: [["Click Register User Link", "link"], ["Fill First Name", 0], ["Fill Last Name", 1], ["Fill Username", 2], ["Fill Password", 3], ["Fill Confirm Password", 4], ["Click Sign Up Button", 5]] },
    { id: 2, name: "Login", folder: "Before login", patterns: 12, sessions: 118, testCases: 1, form: ["field", "field", "btn"],
      steps: [["Open Sign In page", "link"], ["Fill Username", 0], ["Fill Password", 1], ["Click Sign In Button", 2]] },
    { id: 3, name: "Transfer Money", folder: "Transactions", patterns: 17, sessions: 64, testCases: 0, form: transferForm,
      steps: [["Click New Transaction", "link"], ["Select Contact", 0], ["Fill Amount", 1], ["Fill Note", 2], ["Click Pay Button", 3]] },
    { id: 4, name: "Create Bank Account", folder: "Onboarding", patterns: 8, sessions: 37, testCases: 0, form: ["field", "field", "field", "btn"],
      steps: [["Click Create Account", "link"], ["Fill Bank Name", 0], ["Fill Routing Number", 1], ["Fill Account Number", 2], ["Click Save Button", 3]] },
    { id: 5, name: "Request Payment", folder: "Transactions", patterns: 9, sessions: 22, testCases: 0, form: transferForm,
      steps: [["Click New Transaction", "link"], ["Select Contact", 0], ["Fill Amount", 1], ["Click Request Button", 3]] },
    { id: 6, name: "Logout", folder: "After login", patterns: 3, sessions: 96, testCases: 1, form: ["btn"],
      steps: [["Open User Menu", "link"], ["Click Logout", 0]] }
  ];

  const sessions = [
    { id: "S-1300", started: "9 Dec, 11:33", duration: "00:02:12", platform: "Chrome, Windows", actions: 41, patterns: [1, 6] },
    { id: "S-1298", started: "9 Dec, 11:31", duration: "00:02:20", platform: "Firefox, macOS", actions: 38, patterns: [2, 3] },
    { id: "S-1296", started: "9 Dec, 11:27", duration: "00:01:48", platform: "Chrome, Windows", actions: 29, patterns: [2, 5] },
    { id: "S-1294", started: "9 Dec, 11:20", duration: "00:03:05", platform: "Edge, Windows", actions: 52, patterns: [2, 4, 3] },
    { id: "S-1291", started: "9 Dec, 11:12", duration: "00:00:54", platform: "Safari, macOS", actions: 12, patterns: [2, 6] },
    { id: "S-1289", started: "9 Dec, 10:58", duration: "00:02:19", platform: "Chrome, Linux", actions: 41, patterns: [1] },
    { id: "S-1286", started: "9 Dec, 10:41", duration: "00:01:37", platform: "Chrome, Windows", actions: 26, patterns: [2, 3] }
  ];

  const pageObjects = [
    ["Sign Up form", "/signup", 7], ["Sign In form", "/signin", 4], ["Transaction form", "/transaction/new", 6],
    ["Bank account form", "/bankaccounts/new", 5], ["User menu", "/", 3], ["Notifications list", "/notifications", 2]
  ];

  const testCases = [
    { id: 101, name: "Register a new user", patternId: 1, engine: engines[0], lastRun: "passed" },
    { id: 102, name: "Login with valid credentials", patternId: 2, engine: engines[1], lastRun: "passed" },
    { id: 103, name: "Logout from the user menu", patternId: 6, engine: engines[0], lastRun: "passed" }
  ];

  const testRuns = [
    { id: 1646, testCaseId: 103, status: "passed", date: "7 Dec, 16:50", duration: "00:00:10" },
    { id: 1641, testCaseId: 102, status: "passed", date: "7 Dec, 16:48", duration: "00:00:14" },
    { id: 1636, testCaseId: 101, status: "passed", date: "7 Dec, 16:45", duration: "00:00:21" }
  ];

  // Totals of the sample BankApp, matching the product screenshots used elsewhere on the site.
  // Only six pattern groups are modelled in detail; the rest of the counts are fixed offsets.
  const totals = { sessions: 630, actionTypes: 352, patterns: 33, testCasesBefore: 95, testRunsBefore: 384 };

  const kpiColors = { actions: "#5b4ff0", patterns: "#e5484d", tests: "#e9b12f", runs: "#3fae8c" };

  /* ---------- Language ----------
   * The demo follows the page language (<html lang>). Labels and sample data are written in English;
   * on French pages they go through frenchText, with the site's own words (parcours, exécutions).
   * Selectors (data-test="...") stay in English, as in a real application's code. */

  const isFrench = document.documentElement.lang.toLowerCase().startsWith("fr");
  const frenchText = {
    // Interface
    "← Back": "← Retour", "Action Types": "Types d'action", "Main Patterns": "Parcours principaux", "Test Cases": "Cas de test",
    "Test Runs": "Exécutions", "Covered": "Couvert", "Not covered": "Non couvert", "BankApp overview": "Vue d'ensemble BankApp",
    "+ Create Test Case": "+ Créer un cas de test", "Application progress": "Évolution de l'application", "Last 7 days": "7 derniers jours",
    "Pattern group coverage": "Couverture des parcours", "Recent": "Récents", "covered": "couverts", "Sessions": "Sessions",
    "Name": "Nom", "Started at": "Début", "Duration": "Durée", "Platform": "Plateforme", "Actions": "Actions", "Patterns": "Parcours",
    "Open page": "Ouvrir la page", "Recorded actions": "Actions enregistrées", "actions": "actions", "Overview": "Aperçu",
    "Started": "Début", "Journeys": "Parcours", "Pattern Groups": "Parcours", "Folder": "Dossier", "Seen in sessions": "Vu dans les sessions",
    "Test cases": "Cas de test", "Start": "Début", "Stop": "Fin", "Step": "Étape", "Application": "Application", "Start action": "Action de départ",
    "Stop action": "Action de fin", "Associated items": "Éléments associés", "Seen in": "Vu dans", "sessions": "sessions",
    "★ Main path": "★ Chemin principal", "Verify page": "Vérifier la page", "New test case": "Nouveau cas de test", "Steps": "Étapes",
    "from the main path of": "issues du chemin principal de", "main path": "chemin principal", "Framework": "Framework",
    "Save test case": "Enregistrer le cas de test", "Never run": "Jamais exécuté", "Pattern group": "Parcours", "Last run": "Dernière exécution",
    "▶ Run": "▶ Exécuter", "Test case sequence": "Séquence du cas de test", "Status": "Statut", "Date": "Date", "Engine": "Moteur",
    "Execution sequence": "Séquence d'exécution", "Commands": "Commandes", "Passed": "Réussi", "Failed": "Échoué", "Running": "En cours",
    "Waiting": "En attente", "Browser": "Navigateur", "Environment": "Environnement", "Default": "Par défaut", "Executed at": "Exécuté le",
    "Page Objects": "Page Objects", "Page": "Page", "Elements": "Éléments", "Element": "Élément", "Used in": "Utilisé dans",
    "Dashboard": "Tableau de bord", "Home": "Accueil", "Patterns": "Parcours", "Tests": "Tests", "Runs": "Exécutions",
    "Also in Q-Guard": "Aussi dans Q-Guard", "Day": "Jour", "Demo navigation": "Navigation de la démo", "interactive demo": "démo interactive",
    "Q-Guard demo with sample data": "Démo de Q-Guard avec des données fictives", "Test case saved": "Cas de test enregistré",
    "Just now": "À l'instant",
    "Sample chart of action types, patterns, test cases and test runs over 7 days": "Graphique d'exemple : types d'action, parcours, cas de test et exécutions sur 7 jours",
    // Sample data: pattern groups and their folders
    "Register User": "Créer un compte", "Login": "Connexion", "Transfer Money": "Virement", "Create Bank Account": "Ajouter un compte bancaire",
    "Request Payment": "Demander un paiement", "Logout": "Déconnexion", "Before login": "Avant connexion", "Transactions": "Transactions",
    "Onboarding": "Inscription", "After login": "Après connexion",
    // Sample data: recorded actions
    "Click Register User Link": "Cliquer sur le lien Créer un compte", "Fill First Name": "Saisir le prénom", "Fill Last Name": "Saisir le nom",
    "Fill Username": "Saisir l'identifiant", "Fill Password": "Saisir le mot de passe", "Fill Confirm Password": "Confirmer le mot de passe",
    "Click Sign Up Button": "Cliquer sur S'inscrire", "Open Sign In page": "Ouvrir la page de connexion", "Click Sign In Button": "Cliquer sur Se connecter",
    "Click New Transaction": "Cliquer sur Nouvelle transaction", "Select Contact": "Choisir le contact", "Fill Amount": "Saisir le montant",
    "Fill Note": "Saisir la note", "Click Pay Button": "Cliquer sur Payer", "Click Create Account": "Cliquer sur Ajouter un compte",
    "Fill Bank Name": "Saisir le nom de la banque", "Fill Routing Number": "Saisir le code banque", "Fill Account Number": "Saisir le numéro de compte",
    "Click Save Button": "Cliquer sur Enregistrer", "Click Request Button": "Cliquer sur Demander", "Open User Menu": "Ouvrir le menu utilisateur",
    "Click Logout": "Cliquer sur Déconnexion",
    // Sample data: test cases and page objects
    "Register a new user": "Créer un nouvel utilisateur", "Login with valid credentials": "Connexion avec des identifiants valides",
    "Logout from the user menu": "Déconnexion depuis le menu utilisateur", "Sign Up form": "Formulaire d'inscription",
    "Sign In form": "Formulaire de connexion", "Transaction form": "Formulaire de transaction", "Bank account form": "Formulaire de compte bancaire",
    "User menu": "Menu utilisateur", "Notifications list": "Liste des notifications"
  };

  const tr = (english) => (isFrench && frenchText[english] !== undefined ? frenchText[english] : english);
  // Sample dates are written "9 Dec, 11:33"; French pages read "9 déc., 11:33".
  const formatDate = (english) => (isFrench ? english.replace(" Dec", " déc.") : english);
  const formatSeconds = (seconds) => (isFrench ? seconds.toFixed(1).replace(".", ",") : seconds.toFixed(1)) + " s";

  /* ---------- Helpers ---------- */

  const findPattern = (id) => patternGroups.find((group) => group.id === Number(id));
  const findTestCase = (id) => testCases.find((testCase) => testCase.id === Number(id));
  const findRun = (id) => testRuns.find((run) => run.id === Number(id));

  function slugifyStep(label) {
    return label.replace(/^(Click|Fill|Select|Open) /, "").replace(/ (Button|Link)$/, "").toLowerCase().replace(/[^a-z]+/g, "-");
  }

  function selectorFor(label) {
    return "[data-test=\"" + slugifyStep(label) + "\"]";
  }

  function badge(status) {
    const labels = { passed: "Passed", failed: "Failed", running: "Running", waiting: "Waiting" };
    const classes = { passed: "pass", failed: "fail", running: "run", waiting: "wait" };
    return "<span class=\"qgd-badge " + classes[status] + "\">" + tr(labels[status]) + "</span>";
  }

  function thumbnail(form, hitIndex) {
    const parts = form.map((kind, index) => {
      const classes = [kind === "btn" ? "is-btn" : "", index === hitIndex ? "is-hit" : ""].join(" ").trim();
      return "<i class=\"" + classes + "\"></i>";
    });
    if (hitIndex === "link") parts.push("<i class=\"is-link is-hit\"></i>");
    return "<div class=\"qgd-thumb\" aria-hidden=\"true\">" + parts.join("") + "</div>";
  }

  function head(title, actions, backTarget, phoneOnlyBack) {
    const back = backTarget ? "<button class=\"qgd-back" + (phoneOnlyBack ? " qgd-phone-only" : "") + "\" data-go=\"" + backTarget + "\">" + tr("← Back") + "</button>" : "";
    return "<div class=\"qgd-head\"><div class=\"qgd-h3\">" + title + "</div><div class=\"qgd-head-actions\">" + back + (actions || "") + "</div></div>";
  }

  function tableHead(labels) {
    return "<thead><tr>" + labels.map((label) => "<th>" + tr(label) + "</th>").join("") + "</tr></thead>";
  }

  function coveredCount() {
    return patternGroups.filter((group) => group.testCases > 0).length;
  }

  /* ---------- Views ---------- */

  const views = {
    dashboard() {
      const kpis = [
        ["actionTypes", "Action Types", totals.actionTypes, kpiColors.actions, "action-types"],
        ["patterns", "Main Patterns", totals.patterns, kpiColors.patterns, "patterns"],
        ["tests", "Test Cases", totals.testCasesBefore + testCases.length, kpiColors.tests, "test-cases"],
        ["runs", "Test Runs", totals.testRunsBefore + testRuns.length, kpiColors.runs, "runs"]
      ].map((kpi) => "<button class=\"qgd-kpi is-" + kpi[0] + "\" data-go=\"" + kpi[4] + "\" data-kpi=\"" + kpi[0] + "\"><span>" + tr(kpi[1]) + "</span><b>" + kpi[2] + "</b></button>").join("");

      const coverage = patternGroups.map((group) => {
        const covered = group.testCases > 0;
        return "<button data-go=\"pattern/" + group.id + "\">" + tr(group.name) + "</button><span class=\"qgd-muted\">" + tr(covered ? "Covered" : "Not covered") +
          "</span><span class=\"qgd-pill " + (covered ? "ok" : "no") + "\">" + group.testCases + "</span>";
      }).join("");

      return head(tr("BankApp overview"), "<button class=\"qgd-btn\" data-go=\"patterns\">" + tr("+ Create Test Case") + "</button>") +
        "<div class=\"qgd-kpis\">" + kpis + "</div>" +
        "<div class=\"qgd-grid qgd-cols-2\">" +
        "<div class=\"qgd-card\"><div class=\"qgd-h4\">" + tr("Application progress") + " <span class=\"qgd-muted\">" + tr("Last 7 days") + "</span></div>" + chart() + "</div>" +
        "<div class=\"qgd-card\"><div class=\"qgd-h4\">" + tr("Pattern group coverage") + " <span class=\"qgd-muted\">" + tr("Recent") + " · " + coveredCount() + " / " + patternGroups.length + " " + tr("covered") + "</span></div><div class=\"qgd-cov\">" + coverage + "</div></div>" +
        "<div class=\"qgd-card qgd-more qgd-phone-only\"><div class=\"qgd-h4\">" + tr("Also in Q-Guard") + "</div>" +
        "<button data-go=\"page-objects\">" + tr("Page Objects") + "<span aria-hidden=\"true\">›</span></button><button data-go=\"action-types\">" + tr("Action Types") + "<span aria-hidden=\"true\">›</span></button></div>" +
        "</div>";
    },

    sessions() {
      const rows = sessions.map(sessionRow).join("");
      return head(tr("Sessions") + " <span class=\"qgd-count\" data-session-count>" + totals.sessions + "</span>") +
        "<div class=\"qgd-card is-table\"><table class=\"qgd-table\" data-live>" + tableHead(["Name", "Started at", "Duration", "Platform", "Actions", "Patterns"]) + "<tbody>" + rows + "</tbody></table></div>";
    },

    session(sessionId) {
      const session = sessions.find((item) => item.id === sessionId) || sessions[0];
      let number = 0;
      const items = ["<li><span class=\"qgd-num\">" + (++number) + "</span><span>" + tr("Open page") + " <code>/</code></span><em>" + formatSeconds(0) + "</em></li>"];
      session.patterns.forEach((patternId) => {
        const group = findPattern(patternId);
        group.steps.forEach((step, index) => {
          const tag = index === 0 ? " <button class=\"qgd-back\" data-go=\"pattern/" + group.id + "\">↳ " + tr(group.name) + "</button>" : "";
          items.push("<li class=\"is-pattern\"><span class=\"qgd-num\">" + (++number) + "</span><span>" + tr(step[0]) + tag + "</span><em>" + formatSeconds(number * 1.7) + "</em></li>");
        });
      });
      return head(session.id, "", "sessions") +
        "<div class=\"qgd-grid qgd-cols-3\">" +
        "<div class=\"qgd-card\"><div class=\"qgd-h4\">" + tr("Recorded actions") + " <span class=\"qgd-muted\">" + session.actions + " " + tr("actions") + "</span></div><ol class=\"qgd-timeline\">" + items.join("") + "</ol></div>" +
        "<div class=\"qgd-card\"><div class=\"qgd-h4\">" + tr("Overview") + "</div><dl class=\"qgd-dl\"><dt>" + tr("Started") + "</dt><dd>" + formatDate(tr(session.started)) + "</dd><dt>" + tr("Duration") + "</dt><dd>" + session.duration +
        "</dd><dt>" + tr("Platform") + "</dt><dd>" + session.platform + "</dd><dt>" + tr("Journeys") + "</dt><dd>" + session.patterns.map((id) => tr(findPattern(id).name)).join(", ") + "</dd></dl></div>" +
        "</div>";
    },

    patterns() {
      const rows = patternGroups.map((group) =>
        "<tr tabindex=\"0\" role=\"link\" data-go=\"pattern/" + group.id + "\"><td class=\"qgd-link\">" + tr(group.name) + "</td><td>" + tr(group.folder) + "</td><td>" + group.patterns +
        "</td><td>" + group.sessions + "</td><td><span class=\"qgd-pill " + (group.testCases ? "ok" : "no") + "\">" + group.testCases + "</span></td></tr>").join("");
      return head(tr("Pattern Groups") + " <span class=\"qgd-count\">" + patternGroups.length + "</span>") +
        "<div class=\"qgd-card is-table\"><table class=\"qgd-table\">" + tableHead(["Name", "Folder", "Patterns", "Seen in sessions", "Test cases"]) + "<tbody>" + rows + "</tbody></table></div>";
    },

    pattern(patternId) {
      const group = findPattern(patternId) || patternGroups[0];
      const path = group.steps.map((step, index) => {
        const where = index === 0 ? tr("Start") : index === group.steps.length - 1 ? tr("Stop") : tr("Step") + " " + (index + 1);
        return "<div class=\"qgd-step\">" + thumbnail(group.form, step[1]) + "<b title=\"" + tr(step[0]) + "\">" + tr(step[0]) + "</b><small>" + where + "</small></div>";
      }).join("");
      return head(tr(group.name), "<button class=\"qgd-btn\" data-go=\"create/" + group.id + "\">" + tr("+ Create Test Case") + "</button>", "patterns") +
        "<div class=\"qgd-grid qgd-cols-3 qgd-gap-below\">" +
        "<div class=\"qgd-card\"><div class=\"qgd-h4\">" + tr("Overview") + "</div><dl class=\"qgd-dl\"><dt>" + tr("Folder") + "</dt><dd>" + tr("Application") + " / " + tr(group.folder) + "</dd><dt>" + tr("Start action") + "</dt><dd class=\"qgd-link\">" + tr(group.steps[0][0]) +
        "</dd><dt>" + tr("Stop action") + "</dt><dd class=\"qgd-link\">" + tr(group.steps[group.steps.length - 1][0]) + "</dd></dl></div>" +
        "<div class=\"qgd-card\"><div class=\"qgd-h4\">" + tr("Associated items") + "</div><dl class=\"qgd-dl\"><dt>" + tr("Patterns") + "</dt><dd>" + group.patterns + "</dd><dt>" + tr("Seen in") + "</dt><dd>" + group.sessions +
        " " + tr("sessions") + "</dd><dt>" + tr("Test cases") + "</dt><dd>" + group.testCases + "</dd></dl></div></div>" +
        "<div class=\"qgd-card\"><div class=\"qgd-h4\">" + tr("★ Main path") + " <span class=\"qgd-muted\">" + group.steps.length + " " + tr("actions") + "</span></div><div class=\"qgd-path\">" + path + "</div></div>";
    },

    create(patternId) {
      const group = findPattern(patternId) || patternGroups[0];
      const options = engines.map((engine) => "<option>" + engine + "</option>").join("");
      const steps = group.steps.map((step, index) =>
        "<li><span class=\"qgd-num\">" + (index + 1) + "</span><span>" + tr(step[0]) + "<br><code>" + selectorFor(step[0]) + "</code></span><em>" + (index === group.steps.length - 1 ? tr("Verify page") + " /home" : "") + "</em></li>").join("");
      return head(tr("New test case"), "", "pattern/" + group.id) +
        "<div class=\"qgd-grid qgd-cols-3\">" +
        "<div class=\"qgd-card\"><div class=\"qgd-h4\">" + tr("Steps") + " <span class=\"qgd-muted\">" + tr("from the main path of") + " " + tr(group.name) + "</span></div><ol class=\"qgd-timeline\">" + steps + "</ol></div>" +
        "<div class=\"qgd-card\"><div class=\"qgd-field\"><label for=\"qgd-name\">" + tr("Name") + "</label><input id=\"qgd-name\" class=\"qgd-input\" value=\"" + tr(group.name) + " – " + tr("main path") + "\"></div>" +
        "<div class=\"qgd-field\"><label for=\"qgd-engine\">" + tr("Framework") + "</label><select id=\"qgd-engine\" class=\"qgd-select\">" + options + "</select></div>" +
        "<button class=\"qgd-btn\" data-action=\"save\" data-pattern=\"" + group.id + "\">" + tr("Save test case") + "</button></div>" +
        "</div>";
    },

    "test-cases"() {
      const rows = testCases.map((testCase) =>
        "<tr tabindex=\"0\" role=\"link\" data-go=\"test-case/" + testCase.id + "\"><td class=\"qgd-link\">" + tr(testCase.name) + "</td><td>" + tr(findPattern(testCase.patternId).name) + "</td><td><span class=\"qgd-badge tag\">" + testCase.engine +
        "</span></td><td>" + (testCase.lastRun ? badge(testCase.lastRun) : "<span class=\"qgd-muted\">" + tr("Never run") + "</span>") + "</td></tr>").join("");
      return head(tr("Test Cases") + " <span class=\"qgd-count\">" + testCases.length + "</span>", "<button class=\"qgd-btn\" data-go=\"patterns\">" + tr("+ Create Test Case") + "</button>") +
        "<div class=\"qgd-card is-table\"><table class=\"qgd-table\">" + tableHead(["Name", "Pattern group", "Framework", "Last run"]) + "<tbody>" + rows + "</tbody></table></div>";
    },

    "test-case"(testCaseId) {
      const testCase = findTestCase(testCaseId) || testCases[0];
      const group = findPattern(testCase.patternId);
      const steps = group.steps.map((step, index) =>
        "<li><span class=\"qgd-num\">" + (index + 1) + "</span><span>" + tr(step[0]) + "<br><code>" + selectorFor(step[0]) + "</code></span><em></em></li>").join("");
      return head(tr(testCase.name), "<button class=\"qgd-btn\" data-action=\"run\" data-test-case=\"" + testCase.id + "\">" + tr("▶ Run") + "</button>", "test-cases") +
        "<div class=\"qgd-grid qgd-cols-3\">" +
        "<div class=\"qgd-card\"><div class=\"qgd-h4\">" + tr("Test case sequence") + "</div><ol class=\"qgd-timeline\">" + steps + "</ol></div>" +
        "<div class=\"qgd-card\"><div class=\"qgd-h4\">" + tr("Overview") + "</div><dl class=\"qgd-dl\"><dt>" + tr("Pattern group") + "</dt><dd class=\"qgd-link\">" + tr(group.name) + "</dd><dt>" + tr("Framework") + "</dt><dd><span class=\"qgd-badge tag\">" + testCase.engine +
        "</span></dd><dt>" + tr("Last run") + "</dt><dd>" + (testCase.lastRun ? badge(testCase.lastRun) : tr("Never run")) + "</dd></dl></div>" +
        "</div>";
    },

    runs() {
      const rows = testRuns.slice().reverse().map(runRow).join("");
      return head(tr("Test Runs") + " <span class=\"qgd-count\" data-run-total>" + testRuns.length + "</span>") +
        "<div class=\"qgd-card is-table\"><table class=\"qgd-table\">" + tableHead(["Name", "Status", "Date", "Duration", "Engine"]) + "<tbody>" + rows + "</tbody></table></div>";
    },

    run(runId) {
      const run = findRun(runId) || testRuns[0];
      const testCase = findTestCase(run.testCaseId);
      const group = findPattern(testCase.patternId);
      const steps = group.steps.map((step, index) =>
        "<li data-run-step=\"" + index + "\"><span class=\"qgd-num\">" + (index + 1) + "</span><span>" + tr(step[0]) + "<br><code>" + selectorFor(step[0]) +
        "</code></span><span class=\"qgd-badge wait\">" + tr("Waiting") + "</span><em></em><i class=\"qgd-runbar\" aria-hidden=\"true\"></i></li>").join("");
      const donut = "<svg class=\"qgd-donut\" viewBox=\"0 0 118 118\" aria-hidden=\"true\"><circle cx=\"59\" cy=\"59\" r=\"46\" stroke=\"#ececf3\"/>" +
        "<circle class=\"qgd-donut-value\" cx=\"59\" cy=\"59\" r=\"46\" stroke=\"#3fae8c\" pathLength=\"100\" stroke-dasharray=\"0 100\" transform=\"rotate(-90 59 59)\"/></svg>";
      return head("<span class=\"qgd-badge wait\" data-run-status aria-live=\"polite\">" + tr("Waiting") + "</span> " + tr(testCase.name) + "-" + run.id, "", "runs") +
        "<div class=\"qgd-grid qgd-cols-3\">" +
        "<div class=\"qgd-card\"><div class=\"qgd-h4\">" + tr("Execution sequence") + " <span class=\"qgd-muted\" data-run-count>0 / " + group.steps.length + "</span></div><ol class=\"qgd-timeline qgd-seq\">" + steps + "</ol></div>" +
        "<div class=\"qgd-grid qgd-start\">" +
        "<div class=\"qgd-card\"><div class=\"qgd-h4\">" + tr("Commands") + "</div><div class=\"qgd-donut-row\">" + donut +
        "<div class=\"qgd-legend\"><span class=\"qgd-pill ok\" data-run-percent>0%</span><span>" + tr("Passed") + "</span><b data-run-passed>0</b><span class=\"qgd-pill no\">0%</span><span>" + tr("Failed") + "</span><b>0</b></div></div></div>" +
        "<div class=\"qgd-card\"><div class=\"qgd-h4\">" + tr("Overview") + "</div><dl class=\"qgd-dl\"><dt>" + tr("Engine") + "</dt><dd><span class=\"qgd-badge tag\">" + testCase.engine + "</span></dd><dt>" + tr("Browser") + "</dt><dd>Chrome</dd><dt>" + tr("Environment") + "</dt><dd>" + tr("Default") + "</dd><dt>" + tr("Executed at") + "</dt><dd>" + formatDate(run.date) + "</dd></dl></div>" +
        "</div></div>";
    },

    "page-objects"() {
      const rows = pageObjects.map((item) => "<tr><td class=\"qgd-link\">" + tr(item[0]) + "</td><td><code>" + item[1] + "</code></td><td>" + item[2] + "</td></tr>").join("");
      return head(tr("Page Objects") + " <span class=\"qgd-count\">" + pageObjects.length + "</span>", "", "dashboard", true) +
        "<div class=\"qgd-card is-table\"><table class=\"qgd-table\">" + tableHead(["Name", "Page", "Elements"]) + "<tbody>" + rows + "</tbody></table></div>";
    },

    "action-types"() {
      const rows = [];
      patternGroups.forEach((group) => group.steps.forEach((step) => rows.push("<tr><td class=\"qgd-link\">" + tr(step[0]) + "</td><td><code>" + selectorFor(step[0]) + "</code></td><td>" + tr(group.name) + "</td></tr>")));
      return head(tr("Action Types") + " <span class=\"qgd-count\">352</span>", "", "dashboard", true) +
        "<div class=\"qgd-card is-table\"><table class=\"qgd-table\">" + tableHead(["Name", "Element", "Used in"]) + "<tbody>" + rows.join("") + "</tbody></table></div>";
    }
  };

  const chartDays = ["3 Dec", "4 Dec", "5 Dec", "6 Dec", "7 Dec", "8 Dec", "9 Dec"];
  const chartSeries = [
    ["Action Types", kpiColors.actions, [341, 346, 347, 347, 350, 351, 352]],
    ["Test Runs", kpiColors.runs, [355, 368, 369, 368, 380, 385, 387]],
    ["Test Cases", kpiColors.tests, [92, 98, 98, 98, 98, 98, 98]],
    ["Main Patterns", kpiColors.patterns, [12, 27, 27, 27, 32, 33, 33]]
  ];
  // Desktop draws the chart on a 610-unit canvas; phones get a narrower one so labels keep a readable size.
  const chartWide = { width: 610, left: 30, right: 600, labelEvery: 1 };
  const chartNarrow = { width: 320, left: 34, right: 312, labelEvery: 2 };
  let chartGeometry = chartWide;
  const chartX = (index) => chartGeometry.left + index * (chartGeometry.right - chartGeometry.left) / (chartDays.length - 1);
  const chartY = (value) => 170 - value * 0.4;

  function chart() {
    chartGeometry = app && app.classList.contains("is-phone") ? chartNarrow : chartWide;
    const days = chartDays;
    const x = chartX;
    const y = chartY;
    const right = chartGeometry.right;
    const grid = [0, 100, 200, 300, 400].map((value) => "<line x1=\"" + chartGeometry.left + "\" x2=\"" + right + "\" y1=\"" + y(value) + "\" y2=\"" + y(value) + "\"/><text x=\"0\" y=\"" + (y(value) + 3) + "\">" + value + "</text>").join("");
    const lines = chartSeries.map((serie) => "<path pathLength=\"1\" stroke=\"" + serie[1] + "\" d=\"M" + serie[2].map((value, index) => x(index) + " " + y(value)).join(" L") + "\"/>").join("");
    const hover = "<line class=\"qgd-guide\" x1=\"-20\" x2=\"-20\" y1=\"" + y(400) + "\" y2=\"" + y(0) + "\"/>" + chartSeries.map((serie) => "<circle class=\"qgd-dot\" r=\"4\" cx=\"-20\" cy=\"-20\" fill=\"" + serie[1] + "\"/>").join("");
    // The last date is right-aligned on the chart edge so a longer label ("9 déc.") is not cut off.
    const labels = days.map((day, index) => {
      if (index % chartGeometry.labelEvery && index !== days.length - 1) return "";
      return index === days.length - 1
        ? "<text x=\"" + chartGeometry.width + "\" y=\"186\" text-anchor=\"end\">" + formatDate(day) + "</text>"
        : "<text x=\"" + (x(index) - 12) + "\" y=\"186\">" + formatDate(day) + "</text>";
    }).join("");
    const table = "<table class=\"qgd-sr\"><caption>" + tr("Application progress") + "</caption><tr><th>" + tr("Day") + "</th>" + chartSeries.map((serie) => "<th>" + tr(serie[0]) + "</th>").join("") + "</tr>" +
      days.map((day, index) => "<tr><th>" + formatDate(day) + "</th>" + chartSeries.map((serie) => "<td>" + serie[2][index] + "</td>").join("") + "</tr>").join("") + "</table>";
    return "<div class=\"qgd-chart-wrap\"><svg class=\"qgd-chart\" viewBox=\"0 0 " + chartGeometry.width + " 190\" aria-hidden=\"true\">" + grid + lines + hover + labels + "</svg><div class=\"qgd-tip\" aria-hidden=\"true\"></div>" + table + "</div>";
  }

  function sessionRow(session) {
    return "<tr tabindex=\"0\" role=\"link\" data-go=\"session/" + session.id + "\"><td class=\"qgd-link\">" + session.id + "</td><td>" + formatDate(tr(session.started)) + "</td><td>" + session.duration +
      "</td><td>" + session.platform + "</td><td>" + session.actions + "</td><td>" + session.patterns.length + "</td></tr>";
  }

  function runRow(run) {
    const testCase = findTestCase(run.testCaseId);
    return "<tr tabindex=\"0\" role=\"link\" data-go=\"run/" + run.id + "\"><td class=\"qgd-link\">" + tr(testCase.name) + "-" + run.id + "</td><td>" + badge(run.status) + "</td><td>" + formatDate(run.date) + "</td><td>" + run.duration +
      "</td><td><span class=\"qgd-badge tag\">" + testCase.engine + "</span></td></tr>";
  }

  /* ---------- Shell ---------- */

  const icons = {
    dashboard: "<path d=\"M3 10.5 12 3l9 7.5V21H3z\"/><path d=\"M9 21v-6h6v6\"/>",
    sessions: "<path d=\"M4 5h16M4 12h10M4 19h13\"/>",
    "page-objects": "<rect x=\"3\" y=\"3\" width=\"7\" height=\"7\"/><rect x=\"14\" y=\"3\" width=\"7\" height=\"7\"/><rect x=\"3\" y=\"14\" width=\"7\" height=\"7\"/><rect x=\"14\" y=\"14\" width=\"7\" height=\"7\"/>",
    "action-types": "<rect x=\"3\" y=\"8\" width=\"18\" height=\"12\" rx=\"2\"/><path d=\"M6 4h12\"/>",
    patterns: "<circle cx=\"6\" cy=\"6\" r=\"2.5\"/><circle cx=\"18\" cy=\"6\" r=\"2.5\"/><circle cx=\"6\" cy=\"18\" r=\"2.5\"/><circle cx=\"18\" cy=\"18\" r=\"2.5\"/><path d=\"M8.5 6h7M6 8.5v7M18 8.5v7M8.5 18h7\"/>",
    "test-cases": "<rect x=\"4\" y=\"3\" width=\"16\" height=\"18\" rx=\"2\"/><path d=\"M8 8h8M8 12h8M8 16h5\"/>",
    runs: "<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"m10 8 6 4-6 4z\"/>"
  };
  const navItems = [["dashboard", "Dashboard", "Home"], ["sessions", "Sessions", "Sessions"], ["page-objects", "Page Objects"], ["action-types", "Action Types"], ["patterns", "Pattern Groups", "Patterns"], ["test-cases", "Test Cases", "Tests"], ["runs", "Test Runs", "Runs"]];
  const navSection = { session: "sessions", pattern: "patterns", create: "patterns", "test-case": "test-cases", run: "runs" };

  const stage = demoRoot.querySelector(".qgd-stage");
  stage.innerHTML =
    "<div class=\"qgd-app\" role=\"region\" aria-roledescription=\"" + tr("interactive demo") + "\" aria-label=\"" + tr("Q-Guard demo with sample data") + "\">" +
    "<div class=\"qgd-top\"><span class=\"qgd-logo\">Q-GUARD</span><span class=\"qgd-appsel\"><b>BA</b>BankApp</span></div>" +
    "<nav class=\"qgd-side\" aria-label=\"" + tr("Demo navigation") + "\"><div class=\"qgd-side-app\"><b>BA</b>BankApp</div>" +
    navItems.map((item) => "<button class=\"qgd-nav\" data-go=\"" + item[0] + "\" data-nav=\"" + item[0] + "\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\">" + icons[item[0]] + "</svg><span class=\"qgd-nav-label\">" + tr(item[1]) + "</span>" + (item[2] ? "<span class=\"qgd-nav-short\" aria-hidden=\"true\">" + tr(item[2]) + "</span>" : "") + "</button>").join("") +
    "</nav><div class=\"qgd-main\"></div></div>";

  const app = stage.querySelector(".qgd-app");
  const main = stage.querySelector(".qgd-main");
  let currentRoute = "dashboard";
  let runTimer = null;

  // Below the sticky site header: where the top of the demo should sit after a change of view.
  const headerClearance = 84;

  function go(route, fromVisitor) {
    currentRoute = route;
    const parts = route.split("/");
    const view = views[parts[0]] || views.dashboard;
    main.innerHTML = "<div class=\"qgd-view\">" + view(parts[1]) + "</div>";
    main.scrollTop = 0;
    const section = navSection[parts[0]] || parts[0];
    app.querySelectorAll(".qgd-nav").forEach((button) => button.classList.toggle("is-active", button.dataset.nav === section));
    if (parts[0] === "run") requestAnimationFrame(() => paintRun(findRun(parts[1]) || testRuns[0]));
    if (parts[0] === "dashboard") animateCounters();
    if (fromVisitor && app.classList.contains("is-flow")) {
      const top = app.getBoundingClientRect().top;
      if (top < headerClearance) window.scrollTo({ top: window.scrollY + top - headerClearance, behavior: "auto" });
    }
  }

  // KPI numbers that changed since the last visit count up instead of jumping.
  const shownCounters = {};
  function animateCounters() {
    main.querySelectorAll(".qgd-kpi").forEach((card) => {
      const key = card.dataset.kpi;
      const valueElement = card.querySelector("b");
      const target = Number(valueElement.textContent);
      const start = shownCounters[key] === undefined ? target : shownCounters[key];
      shownCounters[key] = target;
      if (start === target || reduceMotion || app.classList.contains("is-flow")) return;
      const startTime = performance.now();
      const tick = (now) => {
        const progress = Math.min((now - startTime) / 700, 1);
        valueElement.textContent = Math.round(start + (target - start) * (1 - Math.pow(1 - progress, 3)));
        if (progress < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }

  function toast(message) {
    const element = document.createElement("div");
    element.className = "qgd-toast";
    element.textContent = message;
    main.appendChild(element);
    setTimeout(() => element.remove(), 2600);
  }

  function saveTestCase(patternId) {
    const group = findPattern(patternId);
    const name = (app.querySelector("#qgd-name") || {}).value || group.name;
    const engine = (app.querySelector("#qgd-engine") || {}).value || engines[0];
    const testCase = { id: 100 + testCases.length + 1, name: name, patternId: group.id, engine: engine, lastRun: null };
    testCases.push(testCase);
    group.testCases += 1;
    go("test-case/" + testCase.id, true);
    toast(tr("Test case saved") + " · " + engine);
  }

  function setBadge(element, status) {
    const labels = { passed: "Passed", running: "Running", waiting: "Waiting" };
    const classes = { passed: "pass", running: "run", waiting: "wait" };
    element.className = "qgd-badge " + classes[status];
    element.textContent = tr(labels[status]);
  }

  // Paints a run's progress in place: no re-render, so rows, donut and counters animate smoothly.
  function paintRun(run) {
    const testCase = findTestCase(run.testCaseId);
    const total = findPattern(testCase.patternId).steps.length;
    const done = run.status === "running" ? run.progress : total;
    const view = main.querySelector(".qgd-view");
    if (!view) return;
    view.querySelectorAll("[data-run-step]").forEach((row) => {
      const index = Number(row.dataset.runStep);
      const status = index < done ? "passed" : index === done && run.status === "running" ? "running" : "waiting";
      if (row.dataset.status === status) return;
      row.dataset.status = status;
      row.classList.toggle("is-running", status === "running");
      row.classList.toggle("is-done", status === "passed");
      setBadge(row.querySelector(".qgd-badge"), status);
      row.querySelector("em").textContent = status === "passed" ? (120 + ((index * 137) % 700)) + " ms" : "";
      if (status === "running") {
        const offset = row.offsetTop - main.clientHeight / 2;
        if (offset > main.scrollTop) main.scrollTo({ top: offset, behavior: reduceMotion ? "auto" : "smooth" });
      }
    });
    const percent = Math.round((done / total) * 100);
    view.querySelector(".qgd-donut-value").setAttribute("stroke-dasharray", percent + " 100");
    view.querySelector("[data-run-percent]").textContent = percent + "%";
    view.querySelector("[data-run-passed]").textContent = done;
    view.querySelector("[data-run-count]").textContent = done + " / " + total;
    setBadge(view.querySelector("[data-run-status]"), run.status === "running" ? "running" : "passed");
  }

  function runTestCase(testCaseId) {
    const testCase = findTestCase(testCaseId);
    const group = findPattern(testCase.patternId);
    const run = { id: 1647 + testRuns.length, testCaseId: testCase.id, status: "running", date: "9 Dec, 14:32", duration: "00:00:0" + group.steps.length, progress: 0 };
    testRuns.push(run);
    go("run/" + run.id, true);
    clearInterval(runTimer);
    runTimer = setInterval(() => {
      run.progress += 1;
      if (run.progress >= group.steps.length) {
        clearInterval(runTimer);
        runTimer = null;
        run.status = "passed";
        testCase.lastRun = "passed";
      }
      if (currentRoute === "run/" + run.id) paintRun(run);
    }, reduceMotion ? 50 : stepDuration);
  }

  app.addEventListener("click", (event) => {
    const target = event.target.closest("[data-go], [data-action]");
    if (!target || !app.contains(target)) return;
    if (target.dataset.action === "save") saveTestCase(target.dataset.pattern);
    else if (target.dataset.action === "run") runTestCase(target.dataset.testCase);
    else go(target.dataset.go, true);
  });

  // Chart: a guide line, a dot on each series and the day's values. Mouse: on hover. Touch: on tap, closed by a tap elsewhere.
  function showChartDay(wrap, clientX) {
    const svg = wrap.querySelector("svg");
    const matrix = svg.getScreenCTM();
    if (!matrix) return;
    const point = new DOMPoint(clientX, 0).matrixTransform(matrix.inverse());
    const index = Math.max(0, Math.min(chartDays.length - 1, Math.round((point.x - chartX(0)) / (chartX(1) - chartX(0)))));
    if (wrap.dataset.index === String(index) && wrap.classList.contains("is-hover")) return;
    wrap.dataset.index = index;
    const guideX = chartX(index);
    const guide = svg.querySelector(".qgd-guide");
    guide.setAttribute("x1", guideX);
    guide.setAttribute("x2", guideX);
    svg.querySelectorAll(".qgd-dot").forEach((dot, serieIndex) => {
      dot.setAttribute("cx", guideX);
      dot.setAttribute("cy", chartY(chartSeries[serieIndex][2][index]));
    });
    const tip = wrap.querySelector(".qgd-tip");
    tip.innerHTML = "<b>" + formatDate(chartDays[index]) + "</b>" + chartSeries.map((serie) =>
      "<span><i style=\"background:" + serie[1] + "\"></i>" + tr(serie[0]) + "<strong>" + serie[2][index] + "</strong></span>").join("");
    // Beside the guide, on the side with room, kept inside the card (wrapper pixels, before any scaling).
    const scale = wrap.offsetWidth / chartGeometry.width;
    const left = guideX * scale;
    const gap = 12;
    const wanted = index > (chartDays.length - 1) / 2 ? left - tip.offsetWidth - gap : left + gap;
    tip.style.transform = "translate(" + Math.round(Math.max(0, Math.min(wanted, wrap.offsetWidth - tip.offsetWidth))) + "px, 0)";
    wrap.classList.add("is-hover");
  }
  function hideChartDay(wrap) {
    wrap.classList.remove("is-hover");
    delete wrap.dataset.index;
  }
  main.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse") return;
    const wrap = event.target.closest(".qgd-chart-wrap");
    if (wrap) showChartDay(wrap, event.clientX);
  });
  main.addEventListener("pointerout", (event) => {
    if (event.pointerType !== "mouse") return;
    const wrap = event.target.closest(".qgd-chart-wrap");
    if (wrap && !wrap.contains(event.relatedTarget)) hideChartDay(wrap);
  });
  // A tap is a short touch that did not scroll: it must never get in the way of scrolling the page.
  let touchStart = null;
  main.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse") return;
    touchStart = { x: event.clientX, y: event.clientY };
  });
  main.addEventListener("pointerup", (event) => {
    if (event.pointerType === "mouse" || !touchStart) return;
    const moved = Math.abs(event.clientX - touchStart.x) + Math.abs(event.clientY - touchStart.y);
    touchStart = null;
    if (moved > 10) return;
    const wrap = event.target.closest(".qgd-chart-wrap");
    main.querySelectorAll(".qgd-chart-wrap.is-hover").forEach((open) => { if (open !== wrap) hideChartDay(open); });
    if (wrap) showChartDay(wrap, event.clientX);
  });
  document.addEventListener("pointerdown", (event) => {
    if (!main.contains(event.target)) main.querySelectorAll(".qgd-chart-wrap.is-hover").forEach(hideChartDay);
  });

  /* ---------- Responsive canvas ----------
   * Wide frames show the full 1280px desktop layout, scaled down. Narrower frames keep the text at
   * a readable size (compactScale) and give the app a narrower canvas instead, which switches its
   * layout like the real application would (icon sidebar, then a top tab bar on phones). */

  const compactScale = 0.8;
  const tabletCanvas = 1000;
  const phoneCanvas = 640;

  function fit() {
    const frameWidth = stage.clientWidth;
    if (!frameWidth) return;
    const wasPhone = app.classList.contains("is-phone");
    const wide = frameWidth / appWidth >= compactScale;
    app.classList.toggle("is-flow", !wide);
    if (wide) {
      // Desktop: the full 1280px layout, scaled down, at a fixed height; long views scroll inside.
      const scale = frameWidth / appWidth;
      app.classList.remove("is-tablet", "is-phone");
      app.style.width = appWidth + "px";
      app.style.height = "640px";
      app.style.transform = "scale(" + scale + ")";
      stage.style.height = Math.round(640 * scale) + "px";
    } else {
      // Tablets and phones: real size (no scaling, readable text, full-size touch targets), and the demo
      // takes the height of its content so a swipe always scrolls the page, never a box inside it.
      app.classList.toggle("is-tablet", frameWidth < tabletCanvas);
      app.classList.toggle("is-phone", frameWidth < phoneCanvas);
      app.style.width = "";
      app.style.height = "";
      app.style.transform = "";
      stage.style.height = "auto";
    }
    // The chart is drawn for the layout: crossing the phone breakpoint redraws the chart alone, so the view
    // and anything typed in it (test case name, framework) are kept, for example when the phone is turned.
    if (wasPhone !== app.classList.contains("is-phone")) {
      const chartWrap = main.querySelector(".qgd-chart-wrap");
      if (chartWrap) chartWrap.outerHTML = chart();
    }
  }
  new ResizeObserver(fit).observe(stage);
  fit();

  // Rows are links for keyboard users too.
  app.addEventListener("keydown", (event) => {
    if ((event.key === "Enter" || event.key === " ") && event.target.matches("tr[data-go]")) {
      event.preventDefault();
      event.target.click();
    }
  });

  go("dashboard");

  /* ---------- Ambient activity ----------
   * No guided tour: the app simply looks alive. Every few seconds, while the demo is on screen and
   * the visitor is not using it, a new session or test run arrives in the view being shown. */

  const ambientEvery = 5200;
  const visitorIdleAfter = 8000;
  const platforms = ["Chrome, Windows", "Firefox, macOS", "Edge, Windows", "Safari, macOS", "Chrome, Linux"];
  let lastVisitorAction = -Infinity;
  let demoOnScreen = false;
  let nextSessionNumber = 1302;

  stage.addEventListener("pointerdown", () => { lastVisitorAction = performance.now(); });
  stage.addEventListener("keydown", () => { lastVisitorAction = performance.now(); });
  stage.addEventListener("focusin", () => { lastVisitorAction = performance.now(); });

  function insertRow(html) {
    const body = main.querySelector(".qgd-table tbody");
    if (!body) return;
    body.insertAdjacentHTML("afterbegin", html);
    body.firstElementChild.classList.add("is-new");
    const maxRows = app.classList.contains("is-flow") ? body.children.length - 1 : 12;
    while (body.children.length > maxRows) body.lastElementChild.remove();
  }

  function newSession() {
    const patternIds = patternGroups.map((group) => group.id);
    const session = {
      id: "S-" + nextSessionNumber,
      started: "Just now",
      duration: "00:0" + (1 + Math.floor(Math.random() * 3)) + ":" + String(10 + Math.floor(Math.random() * 50)),
      platform: platforms[nextSessionNumber % platforms.length],
      actions: 12 + Math.floor(Math.random() * 40),
      patterns: [patternIds[nextSessionNumber % patternIds.length], 2]
    };
    nextSessionNumber += 2;
    sessions.unshift(session);
    totals.sessions += 1;
    return session;
  }

  function ambientTick() {
    const idle = performance.now() - lastVisitorAction > visitorIdleAfter;
    if (!demoOnScreen || document.hidden || !idle || runTimer) return;
    if (currentRoute === "sessions") {
      insertRow(sessionRow(newSession()));
      const count = main.querySelector("[data-session-count]");
      if (count) count.textContent = totals.sessions;
    } else if (currentRoute === "dashboard") {
      newSession();
      totals.actionTypes += Math.random() < 0.3 ? 1 : 0;
      totals.testRunsBefore += 1;
      main.querySelector(".qgd-kpi.is-runs b").textContent = totals.testRunsBefore + testRuns.length;
      main.querySelector(".qgd-kpi.is-actionTypes b").textContent = totals.actionTypes;
      animateCounters();
    }
  }
  if (!reduceMotion) setInterval(ambientTick, ambientEvery);

  /* ---------- Entrance: the app rises into place, then its parts appear in turn ---------- */

  // The app comes in once the headline has faded in (Elementor fadeInUp), like Linear's hero.
  const entranceDelay = 500;
  // Delay + the longest transition of the entrance in hero-product.css.
  const entranceDuration = entranceDelay + 1900;

  function playEntrance() {
    demoRoot.classList.add("is-entering");
    go("dashboard"); // the counters count up while the cards appear
    setTimeout(() => demoRoot.classList.add("is-shown"), entranceDelay);
    setTimeout(() => demoRoot.classList.remove("is-pre", "is-entering"), entranceDuration + 400);
  }

  // On touch layouts the site's back-to-top button would sit on the demo: it steps aside while the demo is on screen.
  if ("IntersectionObserver" in window) {
    new IntersectionObserver((entries) => {
      document.documentElement.classList.toggle("qgd-in-view", entries.some((entry) => entry.isIntersecting));
    }).observe(stage);
  }

  if (!reduceMotion && "IntersectionObserver" in window) {
    demoRoot.classList.add("is-pre");
    let entered = false;
    new IntersectionObserver((entries) => {
      demoOnScreen = entries.some((entry) => entry.isIntersecting);
      if (demoOnScreen && !entered) { entered = true; playEntrance(); }
    }, { threshold: 0.2 }).observe(demoRoot.querySelector(".qgd-frame"));
  }

  /* ---------- Linear-style tilt that flattens on scroll ---------- */

  const frame = demoRoot.querySelector(".qgd-frame");
  // Phones have no tilt (hero-product.css sets transform: none below 768px): nothing to update there.
  const flatLayout = window.matchMedia("(max-width: 767px)");
  if (!reduceMotion) {
    let shownTilt = null;
    const tiltFrame = () => {
      if (flatLayout.matches) return;
      const progress = Math.min(Math.max(window.scrollY / 380, 0), 1);
      const tilt = (14 * (1 - progress)).toFixed(2);
      // Once the frame is flat, further scrolling must not restyle it on every frame.
      if (tilt === shownTilt) return;
      shownTilt = tilt;
      const flat = progress === 1;
      frame.classList.toggle("is-flat", flat);
      frame.classList.toggle("is-tilting", !flat);
      frame.style.setProperty("--qgd-tilt", tilt + "deg");
      frame.style.setProperty("--qgd-scale", (0.95 + 0.05 * progress).toFixed(3));
    };
    let tiltQueued = false;
    window.addEventListener("scroll", () => {
      if (tiltQueued || flatLayout.matches) return;
      tiltQueued = true;
      requestAnimationFrame(() => { tiltQueued = false; tiltFrame(); });
    }, { passive: true });
    flatLayout.addEventListener("change", tiltFrame);
    tiltFrame();
  }
})();

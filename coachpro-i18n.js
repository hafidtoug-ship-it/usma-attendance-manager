/* Coach TOUG Pro UI translations. Club data, form values and report contents
   are managed by their existing modules and are outside this catalog. */
(function () {
  'use strict';
  const rows = `
Tableau de bord|Dashboard|لوحة القيادة
Pilotage saison|Season management|إدارة الموسم
Pilotage intelligent de la saison|Season management|إدارة الموسم
Centre de pilotage de la saison|Season management centre|مركز إدارة الموسم
Championnat pro|League centre|مركز البطولة
Championnat professionnel|League centre|مركز البطولة
Centre professionnel du championnat|League centre|مركز البطولة
Staff technique|Coaching staff|الطاقم الفني
Centre professionnel du staff|Staff centre|مركز الطاقم الفني
Communication|Communication|التواصل
Communication interne|Team communication|التواصل الداخلي
Notifications|Notifications|الإشعارات
Notifications et rappels|Notifications and reminders|الإشعارات والتذكيرات
Hors connexion|Offline access|دون اتصال
ÉQUIPE|TEAM|الفريق
PERFORMANCE|PERFORMANCE|الأداء
ORGANISATION|ORGANISATION|التنظيم
ADMINISTRATION|ADMINISTRATION|الإدارة
Effectif|Roster|قائمة اللاعبين
Présences|Attendance|الحضور
Objectifs individuels|Individual goals|الأهداف الفردية
Matchs & Marque|Games & scoring|المباريات والتسجيل
Matchs & marque|Games & scoring|المباريات والتسجيل
Matchs & Feuille de marque|Games & scoresheets|المباريات وأوراق التسجيل
Statistiques|Statistics|الإحصائيات
Performance avancée|Advanced performance|الأداء المتقدم
Centre de performance avancée|Advanced performance centre|مركز الأداء المتقدم
Charge & récupération|Workload & recovery|الحمل والاستشفاء
Charge physique & récupération|Physical workload & recovery|الحمل البدني والاستشفاء
Rotations & temps de jeu|Rotations & playing time|التناوب ووقت اللعب
Efficacité collective|Team efficiency|الفعالية الجماعية
Feuille en direct|Live scoresheet|ورقة التسجيل المباشر
Feuille intelligente en direct|Live game tracker|متابعة المباراة مباشرة
Bilan automatique|Automatic review|التقرير التلقائي
Bilan automatique d’après-match|Automatic post-game review|تقرير تلقائي بعد المباراة
Bilan automatique d'après-match|Automatic post-game review|تقرير تلقائي بعد المباراة
Calculateur %|Percentage calculator|حاسبة النسب
Calculateur de pourcentage|Percentage calculator|حاسبة النسب المئوية
Tableau tactique|Tactics board|اللوحة التكتيكية
Tableau tactique professionnel|Tactics board|اللوحة التكتيكية
Bibliothèque de séances|Session library|مكتبة الحصص
Notes & Scouting|Notes & scouting|الملاحظات والكشافة
Notes & scouting|Notes & scouting|الملاحظات والكشافة
Scouting adversaires|Opponent scouting|تحليل المنافسين
Centre de scouting des adversaires|Opponent scouting centre|مركز تحليل المنافسين
Centre de scouting|Scouting centre|مركز الكشافة
Analyse vidéo|Video analysis|تحليل الفيديو
Analyses vidéo|Video analyses|تحليلات الفيديو
Centre d’analyse vidéo|Video analysis centre|مركز تحليل الفيديو
Planning|Schedule|البرنامج
Planning des séances|Training schedule|برنامج التدريبات
Aide à la décision|Decision support|دعم القرار
Aide à la décision du coach|Coach decision support|دعم قرارات المدرب
Avant / après-match|Pre-game / post-game|قبل المباراة / بعدها
Dossier avant / après-match|Pre-game and post-game file|ملف ما قبل المباراة وما بعدها
Dossier avant-match|Pre-game file|ملف ما قبل المباراة
Suivi médical|Medical follow-up|المتابعة الطبية
Espace kinésithérapeute|Physiotherapy workspace|فضاء العلاج الطبيعي
Rapports PDF|PDF reports|تقارير PDF
Comptes & accès|Accounts & access|الحسابات والصلاحيات
Gestion des clubs|Club management|إدارة الأندية
Sauvegardes & données|Backups & data|النسخ الاحتياطية والبيانات
Guide & assistance|Guide & support|الدليل والمساعدة
Ma fiche & mes absences|My profile & absences|ملفي وغياباتي
Ma fiche, mes absences et mes statistiques|My profile, absences and statistics|ملفي وغياباتي وإحصائياتي
Ma fiche|My profile|ملفي
Mon équipe|My team|فريقي
Résultats de mon équipe|My team’s results|نتائج فريقي
Mes communications et convocations|My messages and call-ups|رسائلي واستدعاءاتي
Mes notifications|My notifications|إشعاراتي
Mon programme hors connexion|My offline schedule|برنامجي دون اتصال
Calendrier|Calendar|التقويم
Calendrier & classement|Schedule & standings|التقويم والترتيب
Calendrier & Classement|Schedule & standings|التقويم والترتيب
Calendrier et classement|Schedule and standings|التقويم والترتيب
Saison|Season|الموسم
Saison complète|Full season|الموسم كاملاً
Sauvegarder|Back up|نسخ احتياطي
Enregistrer|Save|حفظ
Enregistrer le dossier|Save file|حفظ الملف
Synchroniser maintenant|Sync now|مزامنة الآن
Synchroniser|Sync|مزامنة
Sauvegarde automatique active|Automatic backups active|النسخ الاحتياطي التلقائي مفعّل
Sauvegarde…|Saving…|جارٍ الحفظ…
Cloud : en attente|Cloud sync pending|المزامنة السحابية معلّقة
Mode local|Local mode|الوضع المحلي
PILOTAGE|OVERVIEW|نظرة عامة
Accès direct aux informations prioritaires|Quick access to priority information|وصول سريع إلى المعلومات ذات الأولوية
Tendances et suivi|Trends and tracking|الاتجاهات والمتابعة
Classement et objectifs|Standings and targets|الترتيب والأهداف
Missions et décisions|Tasks and decisions|المهام والقرارات
Annonces et convocations|Announcements and call-ups|الإعلانات والاستدعاءات
Rappels et communications|Reminders and messages|التذكيرات والرسائل
Programme sécurisé|Secure schedule|البرنامج الآمن
Centre des alertes|Alerts centre|مركز التنبيهات
Centre de pilotage · Alertes|Overview · Alerts|لوحة القيادة · التنبيهات
Points à traiter|Items to address|نقاط للمعالجة
Échéances et compétition|Deadlines and competition|المواعيد والمنافسة
Préparer les convocations|Prepare call-ups|إعداد الاستدعاءات
Plan de jeu et bilan|Game plan and review|خطة اللعب والحصيلة
Historique et stratégie|History and strategy|السجل والاستراتيجية
Séquences et corrections|Clips and corrections|المقاطع والتصحيحات
Tirs et progression|Shooting and progress|التصويب والتقدم
RPE et ressenti|RPE and self-reports|الجهد المدرك والتقييم الذاتي
Cinq et remplacements|Lineups and substitutions|الخماسي والتبديلات
Plus/minus et ratings|Plus/minus and ratings|فارق النقاط ومؤشرات الكفاءة
Score et actions|Score and events|النتيجة والأحداث
Synthèse après-match|Post-game summary|ملخص ما بعد المباراة
Joueurs|Players|اللاعبون
Joueuses|Players|اللاعبات
Joueur|Player|اللاعب
Joueuse|Player|اللاعبة
Joueur / joueuse|Player|اللاعب أو اللاعبة
dans l'effectif|on the roster|ضمن القائمة
Bilan|Record|الحصيلة
Points / match|Points per game|النقاط لكل مباراة
Taux de réussite|Shooting percentage|نسبة نجاح التصويب
aux tirs|on shots|في التصويب
Alertes · ouvrir|Alerts · open|فتح التنبيهات
fautes / présences|fouls / attendance|الأخطاء والحضور
Derniers matchs|Recent games|آخر المباريات
Tout voir|View all|عرض الكل
Prochaines échéances|Upcoming events|المواعيد القادمة
Top marqueurs|Top scorers|أفضل المسجلين
Fréquentation des séances|Training attendance|الحضور في التدريبات
Gérer|Manage|إدارة
Connexion|Sign in|تسجيل الدخول
Connecte-toi à ton compte Coach TOUG Pro|Sign in to your Coach TOUG Pro account|سجّل الدخول إلى حسابك في Coach TOUG Pro
Adresse email|Email address|البريد الإلكتروني
Mot de passe|Password|كلمة المرور
Ton mot de passe|Your password|كلمة مرورك
Se connecter|Sign in|تسجيل الدخول
Créer un compte|Create an account|إنشاء حساب
Créer un compte CoachPro|Create a CoachPro account|إنشاء حساب CoachPro
Créer mon compte|Create my account|إنشاء حسابي
Continuer avec Google|Continue with Google|المتابعة باستخدام Google
Redirection vers Google…|Redirecting to Google…|جارٍ الانتقال إلى Google…
J’ai déjà un compte — Se connecter|I already have an account — Sign in|لديّ حساب بالفعل — تسجيل الدخول
Crée un compte personnel indépendant. Son rôle et ses accès seront attribués ensuite par un administrateur.|Create a personal account. An administrator will then assign your role and access.|أنشئ حساباً شخصياً. سيحدد المسؤول دورك وصلاحياتك لاحقاً.
Chaque nouveau compte est indépendant et démarre sans club, équipe ni fiche joueuse. Un administrateur attribuera ensuite le rôle et les accès nécessaires. Mot de passe : 6 caractères minimum.|Each new account starts without a club, team or player profile. An administrator assigns the role and access. The password must have at least 6 characters.|يبدأ كل حساب جديد دون نادٍ أو فريق أو ملف لاعب. يحدد المسؤول الدور والصلاحيات. يجب أن تتكون كلمة المرور من 6 أحرف على الأقل.
Mon compte|My account|حسابي
Gérer le compte|Manage account|إدارة الحساب
Choisis les appareils à déconnecter.|Choose which devices to sign out of.|اختر الأجهزة التي تريد تسجيل الخروج منها.
Retour à l’application|Back to the app|العودة إلى التطبيق
Se déconnecter ici|Sign out on this device|تسجيل الخروج من هذا الجهاز
Se déconnecter partout|Sign out on all devices|تسجيل الخروج من جميع الأجهزة
Les autres appareils restent connectés et conservent leurs notifications.|Other devices stay signed in and keep receiving notifications.|تبقى الأجهزة الأخرى متصلة وتواصل تلقي الإشعارات.
Ouvrir ma copie hors connexion|Open my offline copy|فتح نسختي دون اتصال
Installer sur iPhone ou Android|Install on iPhone or Android|التثبيت على iPhone أو Android
Installer l’application|Install the app|تثبيت التطبيق
Actualiser|Refresh|تحديث
En cours|In progress|قيد التنفيذ
Ajouter|Add|إضافة
Créer|Create|إنشاء
Annuler|Cancel|إلغاء
Fermer|Close|إغلاق
Supprimer|Delete|حذف
Modifier|Edit|تعديل
Archiver|Archive|أرشفة
Valider|Confirm|تأكيد
Réinitialiser|Reset|إعادة ضبط
Effacer|Clear|مسح
Annuler la saisie|Cancel changes|إلغاء الإدخال
Enregistrer…|Saving…|جارٍ الحفظ…
Enregistrement…|Saving…|جارٍ الحفظ…
Enregistrement en cours…|Saving…|جارٍ الحفظ…
Modifications non enregistrées|Unsaved changes|تغييرات غير محفوظة
Chargement en cours…|Loading…|جارٍ التحميل…
Chargement des données de l’équipe…|Loading team data…|جارٍ تحميل بيانات الفريق…
À confirmer|To be confirmed|بانتظار التأكيد
Non renseigné|Not recorded|غير مسجّل
Non renseignée|Not recorded|غير مسجّلة
Non précisée|Not specified|غير محددة
Non évalué|Not assessed|لم يُقيّم
Non fixé|Not set|غير محدد
Aucun|None|لا يوجد
Toutes|All|الكل
Tous|All|الكل
Autre|Other|أخرى
Type|Type|النوع
Date|Date|التاريخ
Heure|Time|الوقت
Période|Period|الفترة
Périmètre|Scope|النطاق
Périmètre :|Scope:|النطاق:
État|Status|الحالة
Observation|Observation|ملاحظة
Titre|Title|العنوان
Priorité|Priority|الأولوية
Priorité élevée|High priority|أولوية عالية
À surveiller|Monitor|للمتابعة
Rechercher|Search|بحث
Rechercher…|Search…|بحث…
Afficher|Show|عرض
Télécharger PDF|Download PDF|تنزيل PDF
Aperçu PDF|PDF preview|معاينة PDF
Ouvrir / partager|Open / share|فتح / مشاركة
Ouvrir / partager le PDF|Open / share PDF|فتح / مشاركة PDF
Ouvrir le PDF / partager|Open / share PDF|فتح / مشاركة PDF
Générer|Generate|إنشاء
Imprimer / Enregistrer en PDF|Print / Save as PDF|طباعة / حفظ بصيغة PDF
Rapport|Report|التقرير
Ajout en cours…|Adding…|جارٍ الإضافة…
Ajouter un joueur|Add a player|إضافة لاعب
Ajouter un joueur / une joueuse|Add a player|إضافة لاعب أو لاعبة
Tout est modifiable directement dans le tableau.|You can edit everything directly in the table.|يمكنك تعديل كل شيء مباشرة في الجدول.
Nom et prénom|Full name|الاسم واللقب
Nom|Name|الاسم
N° de maillot|Jersey number|رقم القميص
N°|No.|الرقم
N° de licence (facultatif)|Licence number (optional)|رقم الرخصة (اختياري)
N° de licence|Licence number|رقم الرخصة
Numéro de licence|Licence number|رقم الرخصة
Poste|Position|المركز
Meneur|Point guard|صانع اللعب
Arrière|Shooting guard|المدافع المسدد
Ailier|Small forward|الجناح
Ailier fort|Power forward|الجناح القوي
Pivot|Centre|لاعب الارتكاز
Taille (cm)|Height (cm)|الطول (سم)
Date de naissance|Date of birth|تاريخ الميلاد
Email (facultatif)|Email (optional)|البريد الإلكتروني (اختياري)
Email du joueur|Player email|البريد الإلكتروني للاعب
Rechercher un joueur…|Search for a player…|ابحث عن لاعب…
Photo de groupe (URL) :|Team photo (URL):|صورة الفريق (الرابط):
Tableau effectif défilant|Scrollable roster table|جدول اللاعبين القابل للتمرير
Faites défiler le tableau horizontalement pour voir toutes les colonnes, y compris les licences.|Scroll the table horizontally to see every column, including licence numbers.|مرّر الجدول أفقياً لرؤية كل الأعمدة، بما فيها أرقام الرخص.
Choisir une joueuse|Select a player|اختر لاعبة
Toutes les joueuses|All players|جميع اللاعبات
Réessayer l’ajout|Retry adding the player|إعادة محاولة الإضافة
Créer un objectif individuel|Create an individual goal|إنشاء هدف فردي
Objectif mesurable, échéance et bilan|Measurable goal, deadline and review|هدف قابل للقياس، موعد وتقييم
Objectif individuel|Individual goal|الهدف الفردي
Indicateur / cible|Metric / target|المؤشر / الهدف
Ajouter au suivi privé|Add to private tracking|إضافة إلى المتابعة الخاصة
Valeur de départ|Starting value|القيمة الأولية
Valeur cible|Target value|القيمة المستهدفة
Unité|Unit|الوحدة
Publier à la joueuse|Share with the player|مشاركة مع اللاعبة
Objectifs publiés|Published goals|الأهداف المنشورة
Séance du jour|Today’s session|حصة اليوم
Date de la séance|Session date|تاريخ الحصة
Choisir une séance|Select a session|اختر حصة
Thème de la séance|Session focus|موضوع الحصة
Heure de la séance|Session time|توقيت الحصة
Enregistrer la feuille|Save attendance sheet|حفظ ورقة الحضور
Tous présents|All present|الجميع حاضر
Tous absents|All absent|الجميع غائب
Nouvelle séance|New session|حصة جديدة
Historique des séances|Session history|سجل الحصص
Afficher l’historique|Show history|عرض السجل
Masquer l’historique|Hide history|إخفاء السجل
Présence|Present|حاضر
Présente|Present|حاضرة
Absent|Absent|غائب
Absente|Absent|غائبة
Retard|Late|متأخر
Blessée|Injured|مصابة
Injustifiée|Unexcused|غير مبررة
Examinée|Reviewed|تمت المراجعة
Justificatifs transmis par les joueuses|Documents submitted by players|المبررات المرسلة من اللاعبات
À examiner et valider|Review and approve|للمراجعة والموافقة
Ajouter au planning|Add to schedule|إضافة إلى البرنامج
Séance|Training session|حصة تدريبية
Match|Game|مباراة
Matchs|Games|المباريات
Tournoi|Tournament|بطولة
Lieu / salle|Venue / gym|المكان / القاعة
Salle / lieu|Gym / venue|القاعة / المكان
Programmer mes entraînements de la semaine|Schedule my weekly training sessions|برمجة التدريبات الأسبوعية
Choisis librement les jours entre dimanche et samedi.|Choose any days from Sunday to Saturday.|اختر الأيام التي تناسبك من الأحد إلى السبت.
À partir du|Starting from|ابتداءً من
Nombre de semaines|Number of weeks|عدد الأسابيع
Programmer les entraînements|Schedule training sessions|برمجة التدريبات
Réinitialiser les jours|Reset selected days|إعادة ضبط الأيام
Dimanche|Sunday|الأحد
Lundi|Monday|الاثنين
Mardi|Tuesday|الثلاثاء
Mercredi|Wednesday|الأربعاء
Jeudi|Thursday|الخميس
Vendredi|Friday|الجمعة
Samedi|Saturday|السبت
Cette semaine|This week|هذا الأسبوع
Planification professionnelle|Training planner|التخطيط للتدريب
Actualiser les fiches|Refresh session plans|تحديث بطاقات الحصص
Semaine précédente|Previous week|الأسبوع السابق
Semaine suivante|Next week|الأسبوع التالي
Semaine du dimanche|Week starting Sunday|الأسبوع ابتداءً من الأحد
PDF semaine|Weekly PDF|تقرير الأسبوع PDF
Fiche de séance|Session plan|بطاقة الحصة
Objectif principal|Main objective|الهدف الرئيسي
Contenu / priorités|Content / priorities|المحتوى / الأولويات
Exercices et systèmes tactiques|Drills and plays|التمارين والخطط التكتيكية
Préparation détaillée|Detailed preparation|تحضير مفصل
Exercices de la séance|Session drills|تمارين الحصة
Bibliothèque d’exercices|Drill library|مكتبة التمارين
Ajouter l’exercice|Add drill|إضافة التمرين
Ajouter le système|Add play|إضافة الخطة
Ajouter un système|Add a play|إضافة خطة
Durée prévue (min)|Planned duration (min)|المدة المقررة (د)
Intensité prévue (1–10)|Planned intensity (1–10)|الشدة المقررة (1–10)
État de la séance|Session status|حالة الحصة
Programmée|Scheduled|مبرمجة
Réalisée|Completed|منجزة
Annulée|Cancelled|ملغاة
Durée réalisée (min)|Actual duration (min)|المدة الفعلية (د)
Intensité constatée (1–10)|Observed intensity (1–10)|الشدة الفعلية (1–10)
Bilan et observations du coach|Coach review and observations|تقييم المدرب وملاحظاته
Suivi individuel de la séance|Individual session tracking|المتابعة الفردية للحصة
Évaluation individuelle à l’entraînement|Individual training assessment|التقييم الفردي في التدريب
Enregistrer la fiche|Save session plan|حفظ بطاقة الحصة
Progression individuelle aux entraînements|Individual training progress|التقدم الفردي في التدريبات
PDF individuel|Individual PDF|تقرير فردي PDF
Bilan de préparation avant match|Pre-game preparation review|تقييم التحضير قبل المباراة
Nouveau match|New game|مباراة جديدة
Journée|Round|الجولة
Numéro de journée|Round number|رقم الجولة
Domicile|Home|داخل الديار
Extérieur|Away|خارج الديار
Terrain neutre|Neutral venue|ملعب محايد
Compétition|Competition|المنافسة
Adversaire|Opponent|المنافس
Feuille de match — qui joue|Match roster|قائمة المشاركين في المباراة
Feuille de marque|Scoresheet|ورقة التسجيل
PDF de ce match|Game PDF|تقرير المباراة PDF
Réinitialiser ce match|Reset this game|إعادة ضبط المباراة
Inverser domicile/extérieur|Swap home and away|تبديل المضيف والضيف
Recalculer depuis les joueuses|Recalculate from player stats|إعادة الحساب من إحصائيات اللاعبات
Enregistrer les statistiques|Save statistics|حفظ الإحصائيات
Programme annuel|Season schedule|برنامج الموسم
PDF calendrier + résultats + classement|Schedule, results and standings PDF|التقويم والنتائج والترتيب PDF
Charger le programme de la saison|Load the season schedule|تحميل برنامج الموسم
Ajouter une journée|Add a round|إضافة جولة
Classement du championnat|League standings|ترتيب البطولة
Classement général|Overall standings|الترتيب العام
Bilan de la saison|Season review|حصيلة الموسم
Évolution journée par journée|Progress by round|التطور حسب الجولة
Points marqués et encaissés|Points scored and allowed|النقاط المسجلة والمستقبلة
Points marqués|Points scored|النقاط المسجلة
Points encaissés|Points allowed|النقاط المستقبلة
Moyennes par joueur|Player averages|متوسطات اللاعبين
Analyse individuelle|Individual analysis|التحليل الفردي
Bilan individuel PDF|Individual report PDF|التقرير الفردي PDF
Période du graphique|Chart period|فترة الرسم البياني
Classement interne de l'équipe|Team rankings|الترتيب داخل الفريق
Rencontre|Game|المباراة
Indicateur|Metric|المؤشر
Points|Points|النقاط
Rebonds|Rebounds|المتابعات
Rebond|Rebound|متابعة
Passes décisives|Assists|التمريرات الحاسمة
Interceptions|Steals|قطع الكرة
Contres|Blocks|الصدات
Balles perdues|Turnovers|الكرات المفقودة
Pertes de balle|Turnovers|فقدان الكرة
Fautes|Fouls|الأخطاء
Faute|Foul|خطأ
Minutes|Minutes|الدقائق
Attaque|Offence|الهجوم
Défense|Defence|الدفاع
Tir|Shooting|التصويب
Réussi|Made|ناجحة
Manqué|Missed|ضائعة
Cartographie des tirs|Shot chart|خريطة التصويب
Choisir un match à relever|Select a game to chart|اختر مباراة لتسجيل التصويبات
Résultat du prochain tir|Result of next shot|نتيجة التصويبة التالية
Enregistrer les tirs|Save shots|حفظ التصويبات
Progression individuelle|Individual progress|التقدم الفردي
Évaluation|Assessment|التقييم
Comparaison de deux rencontres|Compare two games|مقارنة مباراتين
Historique des rencontres|Game history|سجل المباريات
Prolongation|Overtime|وقت إضافي
Aperçu PDF individuel|Individual PDF preview|معاينة التقرير الفردي PDF
Bilan individuel de la période|Individual period review|التقييم الفردي للفترة
Relevé d’une séance|Session workload entry|سجل حمل الحصة
Ouvrir le planning|Open schedule|فتح البرنامج
Durée individuelle réelle (min)|Actual individual duration (min)|المدة الفردية الفعلية (د)
RPE déclaré (0–10)|Reported RPE (0–10)|الجهد المدرك المُبلّغ (0–10)
Enregistrer le relevé|Save entry|حفظ السجل
Récupération quotidienne|Daily recovery|الاستشفاء اليومي
Fatigue ressentie|Perceived fatigue|التعب المدرك
Qualité du sommeil|Sleep quality|جودة النوم
Récupération perçue|Perceived recovery|الاستشفاء المدرك
Enregistrer le ressenti|Save self-report|حفظ التقييم الذاتي
Historique individuel · charges et récupération|Individual workload and recovery history|سجل الحمل والاستشفاء الفردي
Préparer ou relever les rotations|Plan or record rotations|تخطيط التناوب أو تسجيله
Mode|Mode|الوضع
Prévisionnel|Planned|مخطط
Réel observé|Observed|فعلي مرصود
Nombre de périodes|Number of periods|عدد الفترات
4 quarts-temps|4 quarters|أربعة أرباع
Cinq de départ de la période|Starting five for the period|الخماسي الأساسي للفترة
Valider le cinq|Confirm lineup|تأكيد الخماسي
Temps restant|Time remaining|الوقت المتبقي
Remplacement|Substitution|التبديل
Sortant(e)|Player out|اللاعب الخارج
Entrant(e)|Player in|اللاعب الداخل
Chronologie|Timeline|التسلسل الزمني
Temps de jeu · prévu et réel|Playing time · planned and actual|وقت اللعب · المخطط والفعلي
Observations du coach|Coach observations|ملاحظات المدرب
Ouvrir les rotations|Open rotations|فتح التناوب
Bilan collectif|Team review|التقييم الجماعي
Saisir le score d'un intervalle|Enter interval score|إدخال نتيجة الفترة
Début de l'intervalle|Interval start|بداية الفترة
Fin de l'intervalle|Interval end|نهاية الفترة
Enregistrer ce relevé|Save this entry|حفظ هذا السجل
Trier par|Sort by|ترتيب حسب
Associations de cinq|Five-player lineups|تشكيلات الخماسي
Démarrer|Start|بدء
En pause|Paused|متوقف مؤقتاً
Clôturer la période|End period|إنهاء الفترة
Terminer le match|Finish game|إنهاء المباراة
Saisie rapide des actions|Quick event entry|تسجيل سريع للأحداث
Annuler dernière action|Undo last action|التراجع عن آخر إجراء
Confirmer le remplacement|Confirm substitution|تأكيد التبديل
Statistiques du relevé direct|Live tracking statistics|إحصائيات المتابعة المباشرة
Chronologie du match|Game timeline|التسلسل الزمني للمباراة
Transmission après-match|Post-game transfer|نقل البيانات بعد المباراة
Notre équipe|Our team|فريقنا
Contrôle des sources|Source check|فحص المصادر
Évolution du score|Score progression|تطور النتيجة
Objectifs & plan de jeu|Goals & game plan|الأهداف وخطة اللعب
Performance individuelle|Individual performance|الأداء الفردي
Rotations|Rotations|التناوب
Du|From|من
Au|To|إلى
Afficher la période|Show period|عرض الفترة
Tendances collectives|Team trends|الاتجاهات الجماعية
Suivi de l'effectif|Roster tracking|متابعة قائمة اللاعبين
Effectif actif|Active roster|قائمة اللاعبين النشطين
Objectifs actifs|Active goals|الأهداف النشطة
Couverture des données|Data coverage|اكتمال البيانات
Gérer les résultats|Manage results|إدارة النتائج
Objectif de fin de saison|End-of-season target|هدف نهاية الموسم
Objectif de points|Points target|هدف النقاط
Analyse des adversaires|Opponent analysis|تحليل المنافسين
Tous les adversaires|All opponents|جميع المنافسين
Toutes les rencontres|All games|جميع المباريات
Phase aller|First half of the season|مرحلة الذهاب
Phase retour|Second half of the season|مرحلة الإياب
Responsabilité|Responsibility|مسؤولية
Mission|Task|مهمة
Réunion|Meeting|اجتماع
Décision|Decision|قرار
Responsabilités|Responsibilities|المسؤوليات
Missions|Tasks|المهام
Réunions|Meetings|الاجتماعات
Décisions|Decisions|القرارات
Nouveau dossier|New file|ملف جديد
Tous les dossiers|All files|جميع الملفات
Non archivés|Active|غير مؤرشفة
À traiter|To do|للمعالجة
En retard|Overdue|متأخرة
Terminés|Completed|مكتملة
Archivés|Archived|مؤرشفة
Intitulé|Title|العنوان
Responsable / participants|Owner / participants|المسؤول / المشاركون
Date / échéance|Date / deadline|التاريخ / الموعد النهائي
Normale|Normal|عادية
Haute|High|عالية
Basse|Low|منخفضة
Urgente|Urgent|عاجلة
Enregistrer la version|Save version|حفظ النسخة
Historique des versions|Version history|سجل النسخ
Nouvelle publication|New post|منشور جديد
Toute l’équipe (joueuses / joueurs)|Whole team|الفريق بأكمله
Sélection de joueuses / joueurs|Selected players|لاعبون محددون
Staff uniquement · privé|Staff only · private|للجهاز الفني فقط · خاص
Annonce|Announcement|إعلان
Consigne|Instruction|تعليمة
Convocation|Call-up|استدعاء
Rappel|Reminder|تذكير
Destinataires|Recipients|المستلمون
Lieu / rendez-vous|Venue / meeting point|المكان / نقطة اللقاء
Sélection des destinataires|Select recipients|اختيار المستلمين
Tout cocher|Select all|تحديد الكل
Tout décocher|Clear selection|إلغاء تحديد الكل
Message|Message|الرسالة
Publier dans l’application|Publish in the app|النشر في التطبيق
Publications|Posts|المنشورات
Annonces|Announcements|الإعلانات
Consignes|Instructions|التعليمات
Convocations|Call-ups|الاستدعاءات
Rappels|Reminders|التذكيرات
Staff privé|Private staff|خاص بالطاقم
Équipe|Team|الفريق
Sélection|Selection|الاختيار
Suivi des confirmations|Confirmation tracking|متابعة التأكيدات
Connecte-toi à ton équipe.|Sign in to your team.|سجّل الدخول إلى فريقك.
Non lues|Unread|غير المقروءة
Tout marquer comme lu|Mark all as read|تحديد الكل كمقروء
Application mobile et notifications push|Mobile app and push notifications|تطبيق الهاتف والإشعارات الفورية
Installer Coach TOUG Pro|Install Coach TOUG Pro|تثبيت Coach TOUG Pro
Notifications push|Push notifications|الإشعارات الفورية
Activer les notifications push|Enable push notifications|تفعيل الإشعارات الفورية
Envoyer un test|Send a test|إرسال إشعار تجريبي
Désactiver les push|Disable push notifications|إيقاف الإشعارات الفورية
Alertes locales de secours|Fallback local alerts|تنبيهات محلية بديلة
Activer les alertes locales|Enable local alerts|تفعيل التنبيهات المحلية
Désactiver les alertes locales|Disable local alerts|إيقاف التنبيهات المحلية
Programme hors connexion|Offline schedule|البرنامج دون اتصال
Ouvrir la copie en lecture seule|Open the read-only copy|فتح نسخة للقراءة فقط
Retirer la copie locale|Remove local copy|إزالة النسخة المحلية
Phrase secrète hors connexion (10 caractères minimum)|Offline passphrase (at least 10 characters)|عبارة المرور للنسخة دون اتصال (10 أحرف على الأقل)
Confirmer la phrase secrète|Confirm passphrase|تأكيد عبارة المرور
Préparer la copie chiffrée|Prepare encrypted copy|إعداد النسخة المشفرة
Réussis|Made|ناجحة
Tentés|Attempts|المحاولات
Calculer|Calculate|حساب
Graphique de tir|Shot chart|خريطة التصويب
Systèmes tactiques|Tactical plays|الخطط التكتيكية
Nom du système|Play name|اسم الخطة
Nouveau système|New play|خطة جديدة
Enregistrer un système|Save a play|حفظ الخطة
Type de terrain|Court type|نوع الملعب
Terrain complet (28 × 15 m)|Full court (28 × 15 m)|ملعب كامل (28 × 15 م)
Demi-terrain (14 × 15 m)|Half court (14 × 15 m)|نصف ملعب (14 × 15 م)
Systèmes modèles…|Sample plays…|نماذج الخطط…
Ajouter étape|Add step|إضافة خطوة
Précédente|Previous|السابق
Suivante|Next|التالي
Précédent|Previous|السابق
Suivant|Next|التالي
Lire|Play|تشغيل
Pause|Pause|إيقاف مؤقت
Étapes|Steps|الخطوات
Étape du système|Play step|خطوة الخطة
Vitesse|Speed|السرعة
Flèches / trajectoires|Arrows / paths|الأسهم / المسارات
Annuler la dernière action|Undo last action|التراجع عن آخر إجراء
Ouvrir le fichier|Open file|فتح الملف
Tracer sur le terrain|Draw on the court|رسم على الملعب
Déplacement →|Movement →|تحرك ←
Passe ⇢|Pass ⇢|تمريرة
Dribble ∿|Dribble ∿|مراوغة
Écran ⊣|Screen ⊣|حاجز
Texte|Text|نص
Annuler le tracé|Undo path|التراجع عن المسار
Effacer les flèches de l’étape|Clear arrows for this step|مسح أسهم هذه الخطوة
Terrain 3D|3D court|ملعب ثلاثي الأبعاد
Terrain complet · 28 × 15 m|Full court · 28 × 15 m|ملعب كامل · 28 × 15 م
Agrandir|Expand|تكبير
Caméra|Camera|الكاميرا
Perspective|Perspective|منظور
Vue de dessus|Top view|منظر علوي
Dézoomer|Zoom out|تصغير
Zoomer|Zoom in|تكبير
Ballon|Ball|الكرة
Tableau 2D synchronisé|Synced 2D board|لوحة ثنائية الأبعاد متزامنة
Aucune pièce sélectionnée|No piece selected|لم تُحدّد أي قطعة
Changer de camp|Switch ends|تبديل الجهة
Retirer la pièce|Remove piece|إزالة القطعة
Annotations de cette étape|Notes for this step|ملاحظات هذه الخطوة
Vider cette étape|Clear this step|مسح الخطوة
Systèmes enregistrés|Saved plays|الخطط المحفوظة
Systèmes partagés avec l’équipe|Plays shared with the team|الخطط المشتركة مع الفريق
Actualiser les systèmes partagés|Refresh shared plays|تحديث الخطط المشتركة
Exercices|Drills|التمارين
Exercices de la bibliothèque|Library drills|تمارين المكتبة
Séances enregistrées|Saved sessions|الحصص المحفوظة
Toutes catégories|All categories|جميع الفئات
Échauffement|Warm-up|الإحماء
Dribble|Dribbling|المراوغة
Passe|Passing|التمرير
Collectif|Team|جماعي
Jeu réduit|Small-sided game|لعب مصغر
Mon exercice|My drill|تمرين خاص بي
Ma séance du jour|My session today|حصتي اليوم
Vider|Clear|مسح
Ma note|My note|ملاحظتي
Mes notes|My notes|ملاحظاتي
Note|Note|ملاحظة
Technique|Technique|تقني
Tactique|Tactics|تكتيك
Physique|Physical|بدني
Vidéo|Video|فيديو
Transition|Transition|الانتقال
Points forts|Strengths|نقاط القوة
Points faibles / opportunités|Weaknesses / opportunities|نقاط الضعف / الفرص
Tendances offensives|Offensive tendencies|الاتجاهات الهجومية
Tendances défensives|Defensive tendencies|الاتجاهات الدفاعية
Joueurs / joueuses clés|Key players|اللاعبون الأساسيون
Matchs adverses observés|Scouted opponent games|مباريات المنافس المرصودة
Source de l’observation|Observation source|مصدر الملاحظة
Observation tactique|Tactical observation|ملاحظة تكتيكية
Ajouter l’observation|Add observation|إضافة ملاحظة
Copier la note|Copy note|نسخ الملاحظة
Notre plan de jeu adapté|Our adapted game plan|خطة لعبنا المعدلة
Dossier enregistré|Saved file|الملف المحفوظ
Créer une analyse|Create an analysis|إنشاء تحليل
Titre de l’analyse|Analysis title|عنوان التحليل
Date de l’analyse|Analysis date|تاريخ التحليل
Objectif de l’analyse|Analysis goal|هدف التحليل
Aucune vidéo chargée.|No video loaded.|لم يتم تحميل فيديو.
Fermer la vidéo|Close video|إغلاق الفيديو
Associer le lien|Attach link|إرفاق الرابط
Annuler le lien saisi|Cancel link input|إلغاء الرابط المدخل
Lire un fichier vidéo direct|Play a direct video file|تشغيل ملف فيديو مباشر
Ouvrir à la source|Open at source|فتح المصدر
Début|Start|البداية
Fin (facultative)|End (optional)|النهاية (اختياري)
Titre de séquence|Clip title|عنوان المقطع
Phase de jeu|Game phase|مرحلة اللعب
Correction / consigne|Correction / instruction|تصحيح / تعليمة
Ajouter la séquence|Add clip|إضافة المقطع
Rechercher une séquence|Search clips|بحث عن مقطع
Nom du club|Club name|اسم النادي
Nom de l’équipe|Team name|اسم الفريق
Modifier le nom et le logo|Edit name and logo|تعديل الاسم والشعار
Réservé à l’administrateur du club|Club administrators only|لمسؤولي النادي فقط
Administrateur|Administrator|مسؤول
Entraîneur|Coach|مدرب
Administrateur central|Platform administrator|مسؤول المنصة
administrateur central|platform administrator|مسؤول المنصة
entraîneur|coach|مدرب
Choisir une archive|Select a backup|اختر نسخة احتياطية
Voir les données archivées|View archived data|عرض البيانات المؤرشفة
Restauration sécurisée|Safe recovery|استعادة آمنة
Simuler la restauration|Preview recovery|معاينة الاستعادة
Récupérer les éléments manquants|Recover missing items|استعادة العناصر الناقصة
Récupération sportive contrôlée|Controlled recovery of sports data|استعادة البيانات الرياضية المراقبة
Simuler la récupération sportive|Preview sports data recovery|معاينة استعادة البيانات الرياضية
Récupérer les lignes manquantes|Recover missing records|استعادة السجلات الناقصة
Copie sur ton appareil · chiffrée|Encrypted copy on your device|نسخة مشفرة على جهازك
Mot de passe de l’archive|Archive password|كلمة مرور الأرشيف
Confirmer pour exporter|Confirm password to export|تأكيد كلمة المرور للتصدير
10 caractères minimum|At least 10 characters|10 أحرف على الأقل
Même mot de passe|Same password|كلمة المرور نفسها
Inclure les photos et justificatifs référencés (16 Mio maximum)|Include referenced photos and documents (up to 16 MiB)|إدراج الصور والمبررات المرتبطة (حتى 16 ميبيبايت)
Préparer l’archive chiffrée|Prepare encrypted archive|إعداد الأرشيف المشفر
Télécharger l’archive|Download archive|تنزيل الأرشيف
Enregistrer via le menu de partage|Save using the share menu|حفظ عبر قائمة المشاركة
Vérifier un fichier chiffré|Verify encrypted file|فحص ملف مشفر
Récupérer uniquement les fichiers manquants|Recover missing files only|استعادة الملفات الناقصة فقط
État local de l’appareil|Data on this device|البيانات على هذا الجهاز
Exporter en CSV (Excel)|Export as CSV (Excel)|تصدير CSV ‏(Excel)
Statistiques par match|Per-game statistics|إحصائيات كل مباراة
Synchronisation Supabase (cloud)|Supabase sync (cloud)|المزامنة السحابية مع Supabase
Charger les données du club|Load club data|تحميل بيانات النادي
Modifications en attente :|Pending changes:|التغييرات المعلّقة:
Réessayer les saisies en attente|Retry pending entries|إعادة محاولة إرسال الإدخالات المعلّقة
Rappels utiles|Useful reminders|تذكيرات مفيدة
Centre d’aide CoachPro|CoachPro help centre|مركز مساعدة CoachPro
Rechercher dans le guide…|Search the guide…|ابحث في الدليل…
Aucun résultat correspondant.|No matching results.|لا توجد نتائج مطابقة.
Photo|Photo|الصورة
# Maillot|Jersey no.|رقم القميص
Taille|Height|الطول
Naissance|Birth date|الميلاد
Dispo|Availability|الجاهزية
Active|Active|نشطة
Lieu|Venue|المكان
Score|Score|النتيجة
Résultat|Result|النتيجة
Victoire|Win|فوز
Défaite|Loss|خسارة
Nul|Draw|تعادل
à venir|Upcoming|قادمة
MJ|GP|مباريات
Pts/m|PPG|نقاط/م
Tirs|Shots|التصويبات
% Tir|FG%|٪ التصويب
LF|FT|رميات حرة
% LF|FT%|٪ الرميات الحرة
RO|ORB|متابعات هجومية
RD|DRB|متابعات دفاعية
PD|AST|تمريرات حاسمة
Int|STL|قطع
Ctr|BLK|صدات
BP|TO|كرات مفقودة
Aucun joueur. Ajoute ton effectif ci-dessus — ou charge le « modèle de départ » dans l’onglet Données.|No players yet. Add players above or load the starter roster in Backups & data.|لا يوجد لاعبون. أضف اللاعبين أعلاه أو حمّل القائمة الأولية من قسم النسخ الاحتياطية والبيانات.
Aucune séance enregistrée.|No sessions recorded.|لا توجد حصص مسجلة.
Aucun match. Crée ton premier match ci-dessus.|No games yet. Create your first game above.|لا توجد مباريات. أنشئ أول مباراة أعلاه.
Aucune donnée pour l’instant.|No data yet.|لا توجد بيانات حالياً.
Centre de sauvegarde|Backup centre|مركز النسخ الاحتياطي
Dernière archive|Latest backup|آخر نسخة احتياطية
Archives conservées|Stored backups|النسخ المحفوظة
Taille de la dernière|Latest backup size|حجم آخر نسخة
Nom de la sauvegarde|Backup name|اسم النسخة الاحتياطية
Créer une sauvegarde cloud|Create a cloud backup|إنشاء نسخة سحابية
Sauvegarde automatique|Automatic backups|النسخ الاحتياطي التلقائي
Activer|Enable|تفعيل
Programmation · 02 h (Alger)|Scheduled · 02:00 (Algiers)|موعد النسخ · 02:00 (الجزائر)
Dernière vérification sportive|Last sports data check|آخر تحقق من البيانات الرياضية
Archive médicale privée|Private medical archive|أرشيف طبي خاص
Historique et contenu|History and contents|السجل والمحتوى
Choisis un mot de passe réservé à cette copie. Garde-le séparément du fichier. L’application ne pourra pas le retrouver.|Choose a password just for this copy. Keep it separate from the file. The app cannot recover it.|اختر كلمة مرور لهذه النسخة فقط واحتفظ بها منفصلة عن الملف. لا يمكن للتطبيق استرجاعها.
Pour vérifier la copie enregistrée, saisis son mot de passe dans le premier champ, puis sélectionne le fichier téléchargé.|To verify your saved copy, enter its password in the first field and select the downloaded file.|للتحقق من النسخة المحفوظة، أدخل كلمة مرورها في الحقل الأول واختر الملف الذي نزّلته.
Archive datée des données déjà enregistrées sur Supabase, limitée au compte, au club et à l’équipe actifs. Les saisies locales en attente ne font pas partie de cette archive.|Dated backup of data already saved to Supabase for the active account, club and team. Pending local changes are excluded.|نسخة مؤرخة من البيانات المحفوظة على Supabase للحساب والنادي والفريق الحالي. لا تشمل الإدخالات المحلية المعلّقة.
Une archive de sécurité est créée automatiquement avant toute récupération. Les éléments existants restent intacts.|A safety backup is created automatically before recovery. Existing items are preserved.|يُنشأ تلقائياً أرشيف احتياطي قبل الاستعادة وتبقى العناصر الموجودة محفوظة.
Communications, convocations, séances, matchs et échéances du staff selon tes droits.|Messages, call-ups, sessions, games and staff deadlines according to your access.|الرسائل والاستدعاءات والحصص والمباريات ومواعيد الطاقم وفقاً لصلاحياتك.
Sur les appareils compatibles, reçois des rappels même si Coach TOUG Pro est fermé. Aucun nom, résultat sportif ou message privé n’est affiché sur l’écran verrouillé. Le serveur vérifie les nouveaux rappels environ toutes les cinq minutes.|Receive reminders on compatible devices even when Coach TOUG Pro is closed. Names, scores and private messages stay off the lock screen. The server checks for new reminders about every five minutes.|استلم التذكيرات على الأجهزة المتوافقة حتى عند إغلاق Coach TOUG Pro. لا تظهر الأسماء أو النتائج أو الرسائل الخاصة على شاشة القفل. يفحص الخادم التذكيرات كل خمس دقائق تقريباً.
Après le test, ferme l’icône installée, attends le rappel, puis touche la notification. Actualise ici : la réception et l’ouverture seront distinguées de l’envoi serveur.|After requesting a test, close the installed app, wait and then tap the notification. Refresh this screen to check device receipt and opening separately from server delivery.|بعد طلب الاختبار أغلق التطبيق المثبت وانتظر ثم اضغط على الإشعار. حدّث هذه الشاشة لمعرفة وصول الإشعار وفتحه على الجهاز بشكل منفصل عن إرساله من الخادم.
Si ton appareil ne permet pas les push, ces alertes fonctionnent uniquement pendant que Coach TOUG Pro est ouvert.|If your device cannot receive push notifications, these alerts work only while Coach TOUG Pro is open.|إذا كان جهازك لا يدعم الإشعارات الفورية، تعمل هذه التنبيهات فقط عندما يكون Coach TOUG Pro مفتوحاً.
Coach TOUG Pro est installé sur cet appareil.|Coach TOUG Pro is installed on this device.|تم تثبيت Coach TOUG Pro على هذا الجهاز.
iPhone / iPad : dans Safari, touche Partager, puis Sur l’écran d’accueil et Ajouter. Lance ensuite Coach TOUG Pro depuis son icône.|iPhone / iPad: In Safari, tap Share, then Add to Home Screen and Add. Open Coach TOUG Pro from its icon.|على iPhone أو iPad: في Safari اضغط مشاركة، ثم إضافة إلى الشاشة الرئيسية. افتح Coach TOUG Pro من أيقونته.
Android : ouvre Chrome, menu ⋮, puis Installer l’application ou Ajouter à l’écran d’accueil.|Android: Open Chrome, tap ⋮, then Install app or Add to Home screen.|على Android: افتح Chrome واضغط ⋮ ثم تثبيت التطبيق أو إضافة إلى الشاشة الرئيسية.
Pour recevoir des push sur iPhone/iPad, installe l’application sur l’écran d’accueil (iOS/iPadOS 16.4 ou ultérieur), puis ouvre-la.|To receive push notifications on iPhone/iPad, install the app on the Home Screen (iOS/iPadOS 16.4 or later), then open it.|لتلقي الإشعارات على iPhone أو iPad، ثبّت التطبيق على الشاشة الرئيسية (iOS/iPadOS 16.4 أو أحدث) ثم افتحه.
Les notifications push ne sont pas prises en charge ici. Les notifications internes restent disponibles.|This device does not support push notifications here. In-app notifications are still available.|الإشعارات الفورية غير مدعومة هنا. تظل الإشعارات داخل التطبيق متاحة.
Notifications refusées. Réautorise-les dans les réglages de l’appareil ou du navigateur.|Notifications are blocked. Allow them in device or browser settings.|الإشعارات محظورة. اسمح بها في إعدادات الجهاز أو المتصفح.
Vérification de l’abonnement de cet appareil…|Checking this device’s subscription…|جارٍ التحقق من اشتراك هذا الجهاز…
Test demandé. Patiente jusqu’au prochain passage du serveur (environ 5 minutes).|Test requested. Wait for the next server check (about 5 minutes).|تم طلب الاختبار. انتظر دورة الخادم التالية (نحو خمس دقائق).
Le service push a accepté le test. Vérifie sa réception sur ton téléphone.|The push service accepted the test. Check that it appears on your phone.|قبلت خدمة الإشعارات الاختبار. تحقق من وصوله إلى هاتفك.
Envoi temporairement en échec. Le serveur réessaiera automatiquement.|Delivery temporarily failed. The server will retry automatically.|تعذر الإرسال مؤقتاً. سيعيد الخادم المحاولة تلقائياً.
Notifications push activées pour cet appareil.|Push notifications are enabled on this device.|الإشعارات الفورية مفعّلة على هذا الجهاز.
Abonnement expiré : réactive les notifications.|Subscription expired. Enable notifications again.|انتهى الاشتراك. فعّل الإشعارات مجدداً.
Le serveur push n’a pas confirmé l’état. Actualise avant l’activation.|The push server did not confirm the status. Refresh before enabling.|لم يؤكد خادم الإشعارات الحالة. حدّث الصفحة قبل التفعيل.
Serveur push momentanément indisponible. Les rappels internes restent actifs.|The push server is temporarily unavailable. In-app reminders remain active.|خادم الإشعارات غير متاح مؤقتاً. التذكيرات داخل التطبيق ما زالت مفعّلة.
Notifications push non activées. Active-les uniquement sur un appareil personnel.|Push notifications are off. Enable them only on a personal device.|الإشعارات الفورية غير مفعّلة. فعّلها على جهاز شخصي فقط.
En attente de réception sur cet appareil.|Waiting for delivery to this device.|بانتظار وصول الإشعار إلى هذا الجهاز.
Test demandé : ferme l’application et attends environ 5 minutes.|Test requested. Close the app and wait about 5 minutes.|تم طلب الاختبار. أغلق التطبيق وانتظر حوالي خمس دقائق.
Notifications push activées. Utilise le bouton de test.|Push notifications enabled. Use the test button.|تم تفعيل الإشعارات الفورية. استخدم زر الاختبار.
Notifications désactivées sur cet appareil.|Notifications disabled on this device.|تم إيقاف الإشعارات على هذا الجهاز.
Chargement…|Loading…|جارٍ التحميل…
Clubs enregistrés|Registered clubs|الأندية المسجلة
Créer les comptes des joueuses|Create player accounts|إنشاء حسابات اللاعبات
Comptes & accès des joueuses|Player accounts & access|حسابات اللاعبات وصلاحياتهن
Gestion centrale des clubs|Platform club management|الإدارة المركزية للأندية
Créer le club et son équipe|Create club and team|إنشاء النادي وفريقه
Associer un compte à un club|Assign an account to a club|ربط حساب بنادٍ
Club|Club|النادي
Choisir un club|Select a club|اختر نادياً
Administrateur du club|Club administrator|مسؤول النادي
Responsable du club|Club manager|مدير النادي
Associer le compte au club|Assign the account to the club|ربط الحساب بالنادي
Rapport général du club|Club overview report|التقرير العام للنادي
Rapport des absences|Absence report|تقرير الغياب
Rapport d'assiduité|Attendance report|تقرير المواظبة
PDF d'un match précis|Single-game PDF|تقرير مباراة محددة PDF
Générer le PDF de ce match|Generate game PDF|إنشاء تقرير المباراة PDF
Tous les matchs, un par un|All games, one at a time|جميع المباريات، واحدة تلو الأخرى
Détail par séance|Session breakdown|تفاصيل كل حصة
Bilan par joueuse|Player review|تقييم كل لاعبة
Générer la fiche|Generate profile report|إنشاء تقرير اللاعبة
Feuille de présence vierge|Blank attendance sheet|ورقة حضور فارغة
La rencontre|Game details|تفاصيل المباراة
Feuille de marque détaillée|Detailed scoresheet|ورقة التسجيل المفصلة
Non sélectionnées|Players not selected|اللاعبات غير المختارات
Non convoquées|Players not called up|اللاعبات غير المستدعيات
Lecture du match|Game review|قراءة المباراة
Élément|Item|البند
Valeur|Value|القيمة
Marge|Margin|الفارق
Points des joueuses|Player points|نقاط اللاعبات
Fautes de l'équipe|Team fouls|أخطاء الفريق
Joueuses renseignées|Player records entered|اللاعبات المسجلة بياناتهن
Licence|Licence|الرخصة
Min|Min|دقائق
Pts|Pts|نقاط
2 pts|2 pts|نقطتان
3 pts|3 pts|ثلاث نقاط
F|PF|أخطاء
NPJ|DNP|لم تشارك
NJ|DNP|لم تشارك
N/S|Not entered|غير مسجّل
Championnat|League|البطولة
Championat|League|البطولة
Édité le|Issued on|تاريخ الإصدار
Généré avec Coach Toug|Generated with Coach TOUG Pro|أُنشئ باستخدام Coach TOUG Pro
Dossier privé du coach|Private coaching file|ملف خاص بالمدرب
Document privé du coach|Private coaching document|وثيقة خاصة بالمدرب
Document privé|Private document|وثيقة خاصة
Page|Page|صفحة
suite|continued|تابع
Mon club|My club|ناديي
L'essentiel|Overview|ملخص
État de l'effectif|Roster overview|حالة قائمة اللاعبات
Présences aux séances|Training attendance|حضور الحصص
Statistiques d'équipe|Team statistics|إحصائيات الفريق
Axes de travail prioritaires|Training priorities|أولويات العمل
Synthèse|Summary|الملخص
Classement par assiduité|Attendance rankings|الترتيب حسب المواظبة
Détail séance par séance|Session-by-session breakdown|التفاصيل لكل حصة
Observations|Observations|الملاحظات
Résumé des rencontres|Game summary|ملخص المباريات
Moyennes de la période|Period averages|متوسطات الفترة
Échéances à venir|Upcoming events|المواعيد المقبلة
Vue par semaine|Weekly view|عرض أسبوعي
Séances préparées|Prepared sessions|الحصص المحضّرة
Feuille de présence à remplir|Attendance sheet to complete|ورقة حضور للتعبئة
Feuille de présence|Attendance sheet|ورقة الحضور
Détail des présences par séance|Attendance detail by session|تفاصيل الحضور حسب الحصة
Ce que disent les chiffres|What the figures show|قراءة الأرقام
Les situations à traiter en priorité|Cases to review first|الحالات ذات الأولوية
Disponibilité médicale|Medical availability|الجاهزية الطبية
Points de méthode|Methodology|المنهجية
Vue d'ensemble|Overview|نظرة عامة
Les absences excusées|Excused absences|الغيابات المبررة
Les absences examinées|Absences under review|الغيابات قيد المراجعة
Les retards|Late arrivals|التأخر
Les blessures|Injuries|الإصابات
Fiche individuelle|Individual profile|البطاقة الفردية
Comparaison avec le groupe|Comparison with the group|مقارنة مع المجموعة
Joueuses convoquées|Players called up|اللاعبات المستدعيات
Signatures|Signatures|التوقيعات
Feuille de match|Match roster|ورقة المباراة
Calendrier et résultats|Schedule and results|التقويم والنتائج
Calendrier, résultats et classement|Schedule, results and standings|التقويم والنتائج والترتيب
Matchs joués|Games played|المباريات الملعوبة
Séances suivies|Sessions attended|الحصص التي حضرتها
Séances manquées|Sessions missed|الحصص الفائتة
Dont blessures|Including injuries|منها إصابات
Taille moyenne|Average height|متوسط الطول
Production cumulée|Combined output|الحصيلة الإجمالية
Points/match|Points/game|نقاط لكل مباراة
Lecture|Interpretation|القراءة
Objet|Subject|الموضوع
Situation|Status|الحالة
Motif|Reason|السبب
Motif de la convocation|Reason for call-up|سبب الاستدعاء
Prés.|Pres.|حضور
Injust.|Unexc.|غير مبرر
Excus.|Exc.|مبرر
Examin.|Review|قيد المراجعة
Bless.|Inj.|إصابة
Taux|Rate|النسبة
% Tirs|FG%|نسبة التصويب
Reb/m|RPG|متابعات لكل مباراة
PD/m|APG|تمريرات حاسمة لكل مباراة
BP/m|TOPG|كرات مفقودة لكل مباراة
F/m|FPG|أخطاء لكل مباراة
Moyenne du groupe|Group average|متوسط المجموعة
Taux de présence|Attendance rate|نسبة الحضور
Absences injustifiées|Unexcused absences|الغيابات غير المبررة
Retards|Late arrivals|حالات التأخر
Forfait|Forfeit|انسحاب
Forfaits|Forfeits|الانسحابات
Pénalité|Penalty|عقوبة
Pénalités|Penalties|العقوبات
Équipe A|Team A|الفريق أ
Équipe B|Team B|الفريق ب
Écart|Margin|الفارق
Différentiel|Point differential|فارق النقاط
Rencontres jouées|Games played|المباريات الملعوبة
Victoires|Wins|الانتصارات
Défaites|Losses|الهزائم
Points au classement|Standings points|نقاط الترتيب
À domicile|Home|داخل الديار
À l'extérieur|Away|خارج الديار
Bilan victoires/défaites|Win–loss record|حصيلة الفوز والخسارة
Points marqués par match|Points scored per game|النقاط المسجلة لكل مباراة
Réussite aux tirs|Field goal percentage|نسبة نجاح التصويب
Présence effective aux séances|Training attendance|الحضور الفعلي في الحصص
non suivi|Not tracked|غير متابع
Bilan des évaluations|Assessment summary|ملخص التقييمات
Engagement|Engagement|الالتزام
Suivi individuel des entraînements|Individual training tracking|المتابعة الفردية للتدريبات
Contenu détaillé des séances|Session details|تفاصيل الحصص
Objectif individuel observé|Individual goal observed|الهدف الفردي المرصود
Réussite des exercices|Drill success|نجاح التمارين
Rapport de performance avancée|Advanced performance report|تقرير الأداء المتقدم
Bilan individuel de performance|Individual performance report|تقرير الأداء الفردي
Bilan individuel · charge et récupération|Individual workload and recovery report|التقرير الفردي للحمل والاستشفاء
Bilan des rotations et du temps de jeu|Rotations and playing time report|تقرير التناوب ووقت اللعب
Bilan d’efficacité collective|Team efficiency report|تقرير الفعالية الجماعية
Feuille de match intelligente|Live game tracker|متابعة المباراة مباشرة
Coordination du staff technique|Coaching staff coordination|تنسيق الطاقم الفني
Dossier de scouting adversaire|Opponent scouting file|ملف تحليل المنافس
Dossier d’analyse vidéo|Video analysis file|ملف تحليل الفيديو
Suivi de la communication interne|Team communication report|تقرير التواصل الداخلي
Rencontre et couverture|Game and coverage|المباراة والتغطية
Rencontre et périmètre|Game and scope|المباراة والنطاق
Temps de jeu individuel (MM:SS)|Individual playing time (MM:SS)|وقت اللعب الفردي (د:ث)
Chronologie prévue|Planned timeline|التسلسل الزمني المخطط
Chronologie réelle|Observed timeline|التسلسل الزمني الفعلي
Analyse de l’adversaire|Opponent analysis|تحليل المنافس
Références de scouting copiées|Copied scouting references|مراجع الكشافة المنسوخة
Plan de jeu et objectifs collectifs|Game plan and team goals|خطة اللعب والأهداف الجماعية
Rotations prévisionnelles|Planned rotations|التناوب المخطط
Bilan après-match|Post-game review|تقييم ما بعد المباراة
Confrontations avec notre équipe|Games against our team|المواجهات أمام فريقنا
Profil tactique|Tactical profile|الملف التكتيكي
Observations manuelles|Manual observations|الملاحظات اليدوية
Notes copiées|Copied notes|الملاحظات المنسوخة
Plan de jeu adapté|Adapted game plan|خطة اللعب المعدّلة
Systèmes tactiques retenus|Selected tactical plays|الخطط التكتيكية المختارة
Analyse|Analysis|التحليل
Confidentialité|Privacy|الخصوصية
Bilan mensuel|Monthly review|التقييم الشهري
Objectifs et observations du coach|Goals and coach observations|الأهداف وملاحظات المدرب
Objectifs enregistrés dans la fiche|Goals saved in the profile|الأهداف المحفوظة في البطاقة
Objectifs validés et suivi partagé|Approved goals and shared tracking|الأهداف المعتمدة والمتابعة المشتركة
Classement calculé|Calculated standings|الترتيب المحسوب
Aller / retour|First and second halves|الذهاب والإياب
Évolution par journée|Progress by round|التطور حسب الجولة
Adversaires (filtre affiché)|Opponents (current filter)|المنافسون (حسب التصفية الحالية)
Rencontres (filtre affiché)|Games (current filter)|المباريات (حسب التصفية الحالية)
Points de contrôle|Checks|نقاط التحقق
Synthèse du staff|Staff overview|ملخص الطاقم
Suivi des communications|Communication tracking|متابعة التواصل
Rapport affiché. Clique sur « Imprimer / Enregistrer en PDF ».|Report ready. Select Print / Save as PDF.|التقرير جاهز. اختر طباعة / حفظ بصيغة PDF.
Rapport indisponible|Report unavailable|التقرير غير متاح
Rapport indisponible ou périmètre modifié : génère-le à nouveau.|The report is unavailable or the active team/account changed. Generate it again.|التقرير غير متاح أو تغيّر الحساب أو الفريق الحالي. أنشئه مجدداً.
Périmètre modifié : ouvre à nouveau le rapport.|The active team or account changed. Open the report again.|تغيّر الحساب أو الفريق الحالي. افتح التقرير مرة أخرى.
Impression impossible : ouvre le rapport au clavier avec Ctrl+P.|Printing could not start. Use Ctrl+P to print the report.|تعذر بدء الطباعة. استخدم Ctrl+P لطباعة التقرير.
Aucun match sélectionné.|No game selected.|لم تُحدّد مباراة.
Aucun match joué pour l’instant.|No games played yet.|لم تُلعب مباريات بعد.
Choisis un match dans la liste.|Select a game from the list.|اختر مباراة من القائمة.
Choisis d'abord un match dans la liste.|Select a game from the list first.|اختر مباراة من القائمة أولاً.
Aucune feuille de présence enregistrée.|No attendance sheets saved.|لا توجد أوراق حضور محفوظة.
PDF prêt. Sur iPhone : ouvrir puis Partager → Enregistrer dans Fichiers.|PDF ready. On iPhone, open it and select Share → Save to Files.|ملف PDF جاهز. على iPhone افتحه ثم اختر مشاركة ← حفظ في الملفات.
PDF prêt. Sur iPhone : ouvre le fichier puis Partager → Enregistrer dans Fichiers.|PDF ready. On iPhone, open it and select Share → Save to Files.|ملف PDF جاهز. على iPhone افتحه ثم اختر مشاركة ← حفظ في الملفات.
PDF prêt. Sur iPhone, ouvre le fichier puis utilise Partager → Enregistrer dans Fichiers.|PDF ready. On iPhone, open it and select Share → Save to Files.|ملف PDF جاهز. على iPhone افتحه ثم اختر مشاركة ← حفظ في الملفات.
PDF prêt. Si le téléchargement ne se lance pas, touche « Ouvrir le PDF / partager ». Sur iPhone, utilise Partager puis Enregistrer dans Fichiers.|PDF ready. If it does not download, select Open / Share PDF. On iPhone select Share, then Save to Files.|ملف PDF جاهز. إذا لم يبدأ التنزيل، اختر فتح PDF / مشاركة. على iPhone اختر مشاركة ثم حفظ في الملفات.
Aperçu PDF indisponible.|PDF preview unavailable.|معاينة PDF غير متاحة.
Aperçu indisponible.|Preview unavailable.|المعاينة غير متاحة.
Aperçu du bilan indisponible.|Report preview unavailable.|معاينة التقرير غير متاحة.
Téléchargement indisponible. Utilise Aperçu PDF.|Download unavailable. Use PDF preview.|التنزيل غير متاح. استخدم معاينة PDF.
Téléchargement indisponible. Utilise Aperçu PDF puis Imprimer / Enregistrer en PDF.|Download unavailable. Open PDF preview and select Print / Save as PDF.|التنزيل غير متاح. افتح معاينة PDF واختر طباعة / حفظ بصيغة PDF.
Rapport préparé, lien disponible.|Report ready. Open it using the link.|التقرير جاهز. افتحه عبر الرابط.
PDF préparé. Le lien reste disponible dans le dossier.|PDF prepared. You can open the link from the file.|تم إعداد PDF. يمكنك فتح الرابط من الملف.
Rendu PDF indisponible.|PDF rendering unavailable.|تعذر عرض PDF.
Rendu PDF impossible.|The PDF could not be rendered.|تعذر إنشاء PDF.
Choisis une date valide.|Choose a valid date.|اختر تاريخاً صالحاً.
Synchronise d’abord la fiche avec le club pour modifier sa licence.|Sync the profile with the club before editing its licence.|زامن البطاقة مع النادي قبل تعديل الرخصة.
Numéro de licence confirmé par le club.|The club confirmed the licence number.|أكد النادي رقم الرخصة.
Disponibilité confirmée.|Availability confirmed.|تم تأكيد الجاهزية.
Fiche joueuse enregistrée.|Player profile saved.|تم حفظ بطاقة اللاعبة.
Joueuse archivée. Historique conservé.|Player archived. History preserved.|تمت أرشفة اللاعبة وحُفظ سجلها.
Archivage local en attente de synchronisation.|Archived on this device. Sync pending.|تمت الأرشفة على الجهاز والمزامنة معلّقة.
Feuille de présence enregistrée et envoyée au club.|Attendance sheet saved and sent to the club.|تم حفظ ورقة الحضور وإرسالها إلى النادي.
Feuille enregistrée. Elle partira au club dès que tu seras connecté.|Sheet saved. It will sync to the club when you sign in.|تم حفظ الورقة. ستزامَن مع النادي عند تسجيل الدخول.
Feuille enregistrée sur cet appareil — envoi au club impossible pour le moment.|Sheet saved on this device. It could not be sent to the club yet.|حُفظت الورقة على هذا الجهاز. تعذر إرسالها إلى النادي حالياً.
Feuille de présence enregistrée.|Attendance sheet saved.|تم حفظ ورقة الحضور.
Ajoute d’abord des joueurs.|Add players first.|أضف اللاعبين أولاً.
Aucun joueur dans l'effectif.|The roster has no players.|لا يوجد لاعبون في القائمة.
Statistiques enregistrées dans le club.|Statistics saved to the club.|تم حفظ الإحصائيات في النادي.
Statistiques enregistrées.|Statistics saved.|تم حفظ الإحصائيات.
Match créé et enregistré dans Supabase.|Game created and saved to Supabase.|تم إنشاء المباراة وحفظها على Supabase.
Match créé localement ; synchronisation à la reconnexion.|Game created on this device. It will sync when you reconnect.|تم إنشاء المباراة على هذا الجهاز. ستزامَن عند إعادة الاتصال.
Match archivé. Statistiques historiques conservées.|Game archived. Historical statistics preserved.|تمت أرشفة المباراة وحُفظت إحصائياتها التاريخية.
Joueuse NPJ : confirme sa participation avant la saisie.|Player marked DNP. Confirm participation before entering stats.|اللاعبة مسجلة على أنها لم تشارك. أكّد مشاركتها قبل إدخال الإحصائيات.
Désactivation non confirmée. Vérifie ta connexion.|Deactivation not confirmed. Check your connection.|لم يتأكد إيقاف التفعيل. تحقق من اتصالك.
Lecture non confirmée. Actualise et réessaie.|Acknowledgement not confirmed. Refresh and try again.|لم يتأكد تسجيل القراءة. حدّث وحاول مجدداً.
Lecture enregistrée.|Acknowledgement saved.|تم تسجيل القراءة.
Classement recalculé depuis les rencontres.|Standings recalculated from game results.|تمت إعادة حساب الترتيب من نتائج المباريات.
Classement provisoire recalculé. Les scores 0–0 restent à confirmer.|Provisional standings recalculated. The 0–0 scores still need confirmation.|تمت إعادة حساب الترتيب المؤقت. نتائج 0–0 بانتظار التأكيد.
Incohérences à vérifier dans Championnat pro.|Review conflicting entries in the League centre.|راجع الإدخالات المتعارضة في مركز البطولة.
Aucun résultat confirmé.|No confirmed results.|لا توجد نتائج مؤكدة.
Calendrier et classement enregistrés dans le club.|Schedule and standings saved to the club.|تم حفظ التقويم والترتيب في النادي.
Calendrier et classement confirmés.|Schedule and standings confirmed.|تم تأكيد التقويم والترتيب.
Calendrier et classement rechargés depuis le club.|Schedule and standings reloaded from the club.|تمت إعادة تحميل التقويم والترتيب من النادي.
Synchronisation par les tables du club|Sync through club tables|المزامنة عبر جداول النادي
Modifications à synchroniser|Changes pending sync|تغييرات بانتظار المزامنة
Enregistrement non confirmé. Actualise pour vérifier la version enregistrée avant de réessayer.|Save not confirmed. Refresh to verify the saved version before trying again.|لم يتأكد الحفظ. حدّث للتحقق من النسخة المحفوظة قبل إعادة المحاولة.
Écriture non confirmée. Actualise pour vérifier la version enregistrée avant de réessayer.|Save not confirmed. Refresh to verify the saved version before trying again.|لم يتأكد الحفظ. حدّث للتحقق من النسخة المحفوظة قبل إعادة المحاولة.
Aucun score enregistré|No score recorded|لا توجد نتيجة مسجلة
Aucune prochaine rencontre confirmée|No confirmed upcoming game|لا توجد مباراة قادمة مؤكدة
Sans rencontre liée|No linked game|لا توجد مباراة مرتبطة
Aucun système retenu.|No play selected.|لم تُحدّد أي خطة تكتيكية.
Aucun cinq renseigné.|No lineup recorded.|لا توجد تشكيلة خماسية مسجلة.
Aucune durée couverte.|No time covered.|لا توجد مدة مغطاة.
Aucun résultat retenu.|No results included.|لا توجد نتائج معتمدة.
Aucune évaluation enregistrée pour cette personne.|No assessments recorded for this person.|لا توجد تقييمات مسجلة لهذا الشخص.
Match du {0} — {1}|Game on {0} — {1}|مباراة {0} — {1}
Fiche individuelle — {0}|Individual profile — {0}|البطاقة الفردية — {0}
Fiche de séance — {0}|Session plan — {0}|بطاقة الحصة — {0}
Feuille de match — {0} — {1}|Match roster — {0} — {1}|ورقة المباراة — {0} — {1}
Calendrier, résultats et classement — saison {0}|Schedule, results and standings — season {0}|التقويم والنتائج والترتيب — موسم {0}
{0} point(s)|{0} point(s)|{0} نقطة
Totaux de l'équipe :|Team totals:|إجمالي الفريق:
{0} points · tirs {1}/{2} ({3}) · lancers {4}/{5} ({6}) · fautes {7}.|{0} points · field goals {1}/{2} ({3}) · free throws {4}/{5} ({6}) · fouls {7}.|{0} نقطة · التصويب {1}/{2} ({3}) · الرميات الحرة {4}/{5} ({6}) · الأخطاء {7}.
{0} joueuse(s) ne figurent pas sur la feuille de match : {1}. Si une fiche de marque existe malgré la liste, elle reste incluse dans les totaux : vérifie la convocation sans effacer les statistiques.|{0} player(s) are not on the match roster: {1}. Any stats already recorded for them stay in the totals. Check the roster without deleting statistics.|{0} من اللاعبات خارج قائمة المباراة: {1}. تبقى إحصائياتهن المسجلة ضمن الإجمالي. راجع القائمة مع الإبقاء على الإحصائيات.
Le score enregistré ({0}) diffère du total des points des joueuses ({1}). L'écart de {2} point(s) peut correspondre à une saisie incomplète : vérifier sans modifier automatiquement le score ni la feuille.|The recorded score ({0}) differs from the player points total ({1}). The margin of {2} point(s) may reflect incomplete entries. Verify the score and sheet before changing them.|النتيجة المسجلة ({0}) تختلف عن مجموع نقاط اللاعبات ({1}). قد يكون فارق {2} نقطة بسبب إدخال غير مكتمل. راجع النتيجة والورقة قبل تعديلهما.
Le score enregistré correspond au total des points des joueuses : la feuille est cohérente.|The recorded score matches the player points total.|النتيجة المسجلة مطابقة لمجموع نقاط اللاعبات.
Réussite aux tirs : {0} %, au-dessus du seuil de 45 % qui marque un bon niveau collectif.|Field goal percentage: {0}%, at or above the 45% team benchmark.|نسبة نجاح التصويب {0}٪، عند المؤشر الجماعي البالغ 45٪ أو أعلى منه.
Réussite aux tirs : {0} %, sous le seuil de 45 %, la sélection de tir mérite d'être revue.|Field goal percentage: {0}%, below the 45% benchmark. Review shot selection.|نسبة نجاح التصويب {0}٪، أقل من المؤشر البالغ 45٪. راجع اختيار التصويبات.
Aucun tir n'est détaillé, donc aucun pourcentage ne peut être calculé pour cette rencontre.|No shot details were entered, so a shooting percentage is unavailable for this game.|لم تُسجل تفاصيل التصويبات، لذلك لا تتوفر نسبة التصويب لهذه المباراة.
Lancers francs : {0} % sur {1} tentative(s).|Free throws: {0}% on {1} attempt(s).|الرميات الحرة: {0}٪ من {1} محاولة.
{0} a commis {1} faute(s) : à ce niveau, elle joue sous la menace d'une sortie anticipée.|{0} committed {1} foul(s) and was at risk of fouling out.|ارتكبت {0} ما مجموعه {1} من الأخطاء، وكانت مهددة بالخروج بسبب الأخطاء.
Meilleure marqueuse : {0} avec {1} points.|Top scorer: {0} with {1} points.|أفضل مسجلة: {0} برصيد {1} نقطة.
Rapport généré depuis la feuille de marque saisie dans Coach Toug. Les colonnes de tir restent à zéro tant qu'elles n'ont pas été remplies joueuse par joueuse.|Report generated from the scoresheet in Coach TOUG Pro. Shooting columns show zero until each player’s shots are entered.|أُنشئ التقرير من ورقة التسجيل في Coach TOUG Pro. تبقى أعمدة التصويب صفراً حتى إدخال تفاصيل كل لاعبة.
Semaine du {0} au {1}|Week from {0} to {1}|الأسبوع من {0} إلى {1}
{0} rendez-vous programmés. Ce planning peut être affiché au vestiaire ou transmis aux joueurs et aux familles.|{0} scheduled events. You can post this schedule in the locker room or share it with players and families.|{0} مواعيد مبرمجة. يمكنك عرض البرنامج في غرفة الملابس أو مشاركته مع اللاعبين والعائلات.
Génération du PDF…|Generating PDF…|جارٍ إنشاء ملف PDF…
Termine la saisie avant de générer le PDF.|Finish entering the information before generating the PDF.|أكمل الإدخال قبل إنشاء PDF.
Test non confirmé.|Test not confirmed.|لم يتأكد الاختبار.
Enregistrement non confirmé : actualise les fiches avant de réessayer.|Save not confirmed. Refresh the records before trying again.|لم يتأكد الحفظ. حدّث البطاقات قبل إعادة المحاولة.
Dossier enregistré.|File saved.|تم حفظ الملف.
Modifications non enregistrées. Le PDF reprend uniquement le dossier enregistré.|Unsaved changes. The PDF includes only the saved file.|توجد تغييرات غير محفوظة. يتضمن PDF الملف المحفوظ فقط.
À confirmer / à jouer|To confirm / upcoming|للتأكيد / قادمة
Document généré le|Report generated on|تاريخ إنشاء التقرير
Points marqués / encaissés|Points scored / allowed|النقاط المسجلة / المستقبلة
{0} rencontre(s) au programme, dont {1} jouée(s). {2} victoire(s), {3} défaite(s). Les rencontres sans score sont indiquées « À jouer ».|{0} scheduled game(s), {1} played. {2} win(s), {3} loss(es). Games without a score are marked upcoming or to confirm.|{0} مباراة مبرمجة، لُعب منها {1}. عدد الانتصارات {2} والهزائم {3}. تُعرض المباريات دون نتيجة على أنها قادمة أو للتأكيد.
Résultats contradictoires : classement précédent conservé.|Conflicting results: the previous standings have been retained.|النتائج متعارضة: تم الإبقاء على الترتيب السابق.
Barème : victoire 2 points · défaite 1 point · forfait 0 point · pénalité −1 point.|Scoring: win 2 points · loss 1 point · forfeit 0 points · penalty −1 point.|سلم النقاط: الفوز نقطتان · الخسارة نقطة · الانسحاب صفر · العقوبة خصم نقطة.
Le classement des autres équipes dépend des rencontres du championnat saisies.|Other teams’ standings depend on the league games entered.|يعتمد ترتيب الفرق الأخرى على مباريات البطولة المسجّلة.
Document généré depuis Coach Toug Basketball Suite. Pour conserver le PDF : dans la fenêtre d'impression, choisis « Enregistrer au format PDF » comme destination.|Generated by Coach TOUG Pro. To keep a PDF, select Save as PDF in the print dialog.|أُنشئ بواسطة Coach TOUG Pro. للاحتفاظ بنسخة PDF اختر حفظ بصيغة PDF في نافذة الطباعة.
Joueuses sur la feuille|Players on the roster|اللاعبات في ورقة المباراة
Effectif concerné|Eligible roster|قائمة اللاعبات المعنيات
Aucune joueuse convoquée : coche au moins une joueuse.|No players called up. Select at least one player.|لا توجد لاعبات مستدعيات. اختر لاعبة واحدة على الأقل.
Choisis d'abord un match.|Select a game first.|اختر مباراة أولاً.
Ajoute d'abord ton effectif.|Add your roster first.|أضف قائمة اللاعبين أولاً.
Lieu (facultatif)|Venue (optional)|المكان (اختياري)
{0} séance(s) figurent dans la bibliothèque, pour un volume total de {1} minutes de travail planifié.|The library contains {0} session(s) with {1} minutes of planned work in total.|تتضمن المكتبة {0} حصة بمجموع {1} دقيقة من العمل المخطط.
Rapport préparé ; le lien reste disponible.|Report ready. The link remains available.|التقرير جاهز والرابط متاح.
Rendu indisponible.|Rendering unavailable.|العرض غير متاح.
Le PDF ne peut pas être généré sur cet appareil.|This device could not generate the PDF.|تعذر إنشاء PDF على هذا الجهاز.
Prévu|Planned|مخطط
Réel|Actual|فعلي
Objectif|Goal|الهدف
Exercice|Drill|التمرين
Préparation figée|Preparation locked|تم تثبيت التحضير
Suivi du plan de jeu|Game plan tracking|متابعة خطة اللعب
Les notes renseignées des séances non annulées sont incluses. Les absences et les résultats de match ne sont pas modifiés.|Recorded assessments from non-cancelled sessions are included. Absences and game results are unchanged.|تشمل الوثيقة التقييمات المسجلة للحصص غير الملغاة. تبقى الغيابات ونتائج المباريات محفوظة.
{0} séance(s) évaluée(s) non annulée(s) · {1} réalisée(s) confirmée(s) · {2} fiche(s) au total|{0} assessed sessions not cancelled · {1} confirmed complete · {2} total records|{0} حصة مقيّمة غير ملغاة · {1} حصة مؤكدة الإنجاز · {2} بطاقة إجمالاً
Connecte-toi à un compte coach autorisé.|Sign in with an authorised coaching account.|سجّل الدخول بحساب مدرب مخوّل.
Création de l’archive serveur…|Creating cloud backup…|جارٍ إنشاء النسخة السحابية…
Contrôle des références et des fichiers…|Checking references and files…|جارٍ التحقق من المراجع والملفات…
Simulation sportive terminée. Aucune donnée modifiée.|Sports recovery preview completed. No data changed.|اكتملت معاينة الاستعادة الرياضية. لم تتغير أي بيانات.
Synchronise les données puis relance la simulation.|Sync data, then run the preview again.|زامن البيانات ثم أعد المعاينة.
Sécurité avant récupération…|Creating a safety backup before recovery…|جارٍ إنشاء نسخة أمان قبل الاستعادة…
Réception sur cet appareil non encore constatée. Une acceptation serveur ne prouve pas la réception.|Delivery has not yet been recorded on this device. Server acceptance alone does not confirm delivery.|لم يُسجل الاستلام على هذا الجهاز بعد. قبول الخادم وحده لا يؤكد الوصول.
Actualisation des informations de ton équipe…|Refreshing your team’s information…|جارٍ تحديث بيانات فريقك…
Notifications indisponibles. Vérifie ta connexion ou ton affectation, puis actualise.|Notifications unavailable. Check your connection or team assignment, then refresh.|الإشعارات غير متاحة. تحقق من الاتصال أو تعيين الفريق ثم حدّث الصفحة.
Renseigne une adresse email valide et ton mot de passe.|Enter a valid email address and your password.|أدخل بريداً إلكترونياً صالحاً وكلمة مرورك.
Connexion…|Signing in…|جارٍ تسجيل الدخول…
Connecté.|Signed in.|تم تسجيل الدخول.
Saisis une adresse email valide et un mot de passe de 6 caractères minimum.|Enter a valid email address and a password of at least 6 characters.|أدخل بريداً إلكترونياً صالحاً وكلمة مرور من 6 أحرف على الأقل.
Création du compte indépendant…|Creating your personal account…|جارٍ إنشاء حسابك الشخصي…
Compte créé. Vérifie ta boîte email, confirme ton adresse, puis reviens ici pour te connecter.|Account created. Check your inbox, confirm your email address, then return here to sign in.|تم إنشاء الحساب. افحص بريدك وأكّد عنوانك ثم عد لتسجيل الدخول.
Saisis au moins 10 caractères dans le premier champ.|Enter at least 10 characters in the first field.|أدخل 10 أحرف على الأقل في الحقل الأول.
Confirme le mot de passe pour exporter.|Confirm the password to export.|أكّد كلمة المرور للتصدير.
Les deux mots de passe sont différents. Corrige la confirmation.|The passwords differ. Correct the confirmation.|كلمتا المرور مختلفتان. صحّح التأكيد.
Les deux mots de passe correspondent.|The passwords match.|كلمتا المرور متطابقتان.
Le compte ou l’archive a changé. Prépare une nouvelle copie.|The account or archive changed. Prepare a new copy.|تغيّر الحساب أو الأرشيف. جهّز نسخة جديدة.
Sur iPhone, utilise le menu de partage puis « Enregistrer dans Fichiers ».|On iPhone, open the share menu and select Save to Files.|على iPhone افتح قائمة المشاركة واختر حفظ في الملفات.
Copie partielle. Des fichiers manquent. Réessaie avec une connexion stable ou conserve cette copie partielle.|Partial copy: some files are missing. Try again with a stable connection or keep this partial copy.|النسخة جزئية وبعض الملفات مفقودة. أعد المحاولة باتصال مستقر أو احتفظ بهذه النسخة الجزئية.
Archive prête. Appuie sur « Télécharger l’archive » pour la conserver.|Archive ready. Select Download archive to save it.|الأرشيف جاهز. اختر تنزيل الأرشيف لحفظه.
Vérifie la présence du fichier dans le dossier choisi.|Check that the file is in the folder you selected.|تحقّق من وجود الملف في المجلد الذي اخترته.
Enregistrement annulé. La copie reste disponible.|Saving cancelled. The copy is still available.|أُلغي الحفظ. النسخة ما زالت متاحة.
Menu indisponible. Utilise « Télécharger l’archive ».|Share menu unavailable. Select Download archive.|قائمة المشاركة غير متاحة. اختر تنزيل الأرشيف.
Sélectionne une archive.|Select an archive.|اختر أرشيفاً.
Confirme le mot de passe de cette copie.|Confirm this copy’s password.|أكّد كلمة مرور هذه النسخة.
Lecture de l’archive…|Reading archive…|جارٍ قراءة الأرشيف…
Chiffrement en cours…|Encrypting…|جارٍ التشفير…
Fichier trop volumineux.|File is too large.|حجم الملف كبير جداً.
Taille du fichier non valide.|Invalid file size.|حجم الملف غير صالح.
Périmètre modifié.|The active account or team changed.|تغيّر الحساب أو الفريق الحالي.
Données actualisées.|Data refreshed.|تم تحديث البيانات.
Sans photos ni justificatifs|Without photos or supporting documents|دون صور أو مبررات
Crée ou sélectionne une archive dans le centre de sauvegarde.|Create or select an archive in the backup centre.|أنشئ أرشيفاً أو اختره في مركز النسخ الاحتياطي.
Opération impossible.|The operation could not be completed.|تعذر إكمال العملية.
Synchronisation en cours.|Sync in progress.|المزامنة جارية.
Dossier privé enregistré. Les données source sont inchangées.|Private file saved. Source data is unchanged.|تم حفظ الملف الخاص وبقيت بيانات المصدر محفوظة.
Dossier vidéo privé enregistré. Aucun fichier vidéo téléversé.|Private video file saved. No video file was uploaded.|تم حفظ ملف تحليل الفيديو الخاص دون رفع الفيديو.
Scouting privé enregistré. Les données source restent inchangées.|Private scouting file saved. Source data is unchanged.|تم حفظ ملف تحليل المنافس الخاص وبقيت بيانات المصدر محفوظة.
Dossier de rotations enregistré. Feuille officielle inchangée.|Rotations file saved. Official scoresheet unchanged.|تم حفظ ملف التناوب وبقيت ورقة التسجيل الرسمية محفوظة.
Sélectionne une fiche avant de générer le PDF.|Select a profile before generating the PDF.|اختر بطاقة قبل إنشاء PDF.
Reconnecte-toi à ton équipe avant de générer le PDF.|Reconnect to your team before generating the PDF.|أعد الاتصال بفريقك قبل إنشاء PDF.
Le match sélectionné est introuvable.|The selected game could not be found.|تعذر العثور على المباراة المحددة.
Impossible de générer le bilan individuel. Réessaie.|Could not generate the individual report. Try again.|تعذر إنشاء التقرير الفردي. أعد المحاولة.
Charge les fiches du coach avant de générer le PDF.|Load the coaching records before generating the PDF.|حمّل بطاقات المدرب قبل إنشاء PDF.
Choisis un joueur ou une joueuse pour générer le PDF.|Select a player to generate the PDF.|اختر لاعباً أو لاعبة لإنشاء PDF.
Le PDF reprend seulement les données enregistrées. Enregistre tes modifications pour les inclure.|The PDF uses saved data. Save your changes to include them.|يتضمن PDF البيانات المحفوظة فقط. احفظ تغييراتك لإدراجها.
PDF individuel généré. Consulte les téléchargements ou l’aperçu PDF de ton appareil.|Individual PDF ready. Check Downloads or the PDF preview on your device.|التقرير الفردي PDF جاهز. راجع التنزيلات أو معاينة PDF على جهازك.
Aucune échéance à venir dans le planning.|No upcoming events on the schedule.|لا توجد مواعيد مقبلة في البرنامج.
Réessayer|Try again|إعادة المحاولة
Rencontre liée : {0} · {1}|Linked game: {0} · {1}|المباراة المرتبطة: {0} · {1}
Lien|Link|الرابط
Fichier local référencé|Referenced local file|الملف المحلي المشار إليه
Aucune source associée|No source linked|لا يوجد مصدر مرتبط
Dossier affiché|Current report|الملف المعروض
{0} repère(s) · timestamps relatifs à la vidéo|{0} clip marker(s) · times relative to the video|{0} علامة · التوقيت محسوب من بداية الفيديو
Correction|Correction|التصحيح
Ce PDF contient les repères et observations, pas les images ou extraits vidéo. Les sources de scouting, les systèmes, les exercices et les séances restent inchangés.|This PDF contains clip markers and observations. Video frames and clips are excluded. Scouting sources, plays, drills and sessions stay unchanged.|يتضمن هذا الملف علامات المقاطع والملاحظات. لا يتضمن صور الفيديو أو مقاطعه. تبقى مصادر تحليل المنافس والخطط والتمارين والحصص محفوظة.
Enregistre le dossier avant le PDF.|Save the report before exporting the PDF.|احفظ الملف قبل تصدير PDF.
Complet|Complete|مكتمل
Partiel|Partial|جزئي
Périodes couvertes · fin non confirmée|Periods covered · final whistle unconfirmed|تمت تغطية الفترات · نهاية المباراة غير مؤكدة
{0} · couverture {1} / {2} · départ : {3}|{0} · coverage {1} / {2} · starting lineup: {3}|{0} · التغطية {1} / {2} · التشكيلة الأولى: {3}
{0} restant : {1} sort / {2} entre|{0} remaining: {1} out / {2} in|المتبقي {0}: خروج {1} / دخول {2}
Prévu : {0} / {1} · {2}|Planned: {0} / {1} · {2}|المخطط: {0} / {1} · {2}
Réel : {0} / {1} · {2}|Actual: {0} / {1} · {2}|الفعلي: {0} / {1} · {2}
Temps collectif réel : {0} · remplacements : {1}|Actual team minutes: {0} · substitutions: {1}|وقت اللعب الفعلي للفريق: {0} · التبديلات: {1}
Document privé · dossier enregistré uniquement. Feuille officielle inchangée.|Private document · saved report only. The official scoresheet remains unchanged.|وثيقة خاصة · تتضمن الملف المحفوظ فقط. ورقة التسجيل الرسمية محفوظة.
{0} · prévu {1} · réel {2}|{0} · planned {1} · actual {2}|{0} · المخطط {1} · الفعلي {2}
{0} · prévu {1} · réel {2} · écart {3}|{0} · planned {1} · actual {2} · difference {3}|{0} · المخطط {1} · الفعلي {2} · الفارق {3}
Les durées partielles sont des durées couvertes. — = non renseigné. Écart uniquement pour deux phases complètes de même durée. Aucun +/- déduit.|Partial times show only the period covered. — means not recorded. Differences are shown for two complete phases of equal duration. No plus/minus is calculated.|تمثل الأوقات الجزئية المدة المغطاة فقط. الرمز — يعني غير مسجّل. يظهر الفارق فقط بين مرحلتين مكتملتين متساويتين في المدة. لا يُحسب مؤشر زائد/ناقص.
Prochaine rencontre : {0}|Next game: {0}|المباراة المقبلة: {0}
Fiche affichée|Current file|البطاقة المعروضة
{0} score(s) cohérent(s) · {1} V / {2} D / {3} N|{0} consistent score(s) · {1} W / {2} L / {3} D|{0} نتيجة متسقة · {1} فوز / {2} خسارة / {3} تعادل
Nos points / match : {0} · points adverses / match : {1}|Our points per game: {0} · opponent points per game: {1}|نقاطنا لكل مباراة: {0} · نقاط المنافس لكل مباراة: {1}
{0} match(s) observé(s) · données non estimées|{0} game(s) observed · recorded figures only|{0} مباراة مرصودة · الإحصائيات المسجلة فقط
{0} renseigné(s)|{0} recorded|{0} مسجّلة
{0} match(s) renseigné(s)|{0} game(s) recorded|{0} مباراة مسجّلة
Réussite 3 pts|Three-point percentage|نسبة نجاح التصويب الثلاثي
aucun tir renseigné|no shots recorded|لا توجد تصويبات مسجّلة
{0} · contre {1} · source : {2}|{0} · against {1} · source: {2}|{0} · أمام {1} · المصدر: {2}
{0} · {1} · {2} étape(s)|{0} · {1} · {2} step(s)|{0} · {1} · {2} خطوة
Adaptation|Adjustment|التعديل
Système|Play|الخطة
Points faibles|Weaknesses|نقاط الضعف
Rebonds offensifs|Offensive rebounds|المتابعات الهجومية
Transition et rebond adverses|Opponent transition and rebounding|انتقال المنافس ومتابعاته
Réponses offensives|Offensive responses|الحلول الهجومية
Réponses défensives|Defensive responses|الحلول الدفاعية
Transition et protection du rebond|Transition and rebound protection|الانتقال وتأمين المتابعات
Priorités collectives / points à travailler|Team priorities and areas to work on|أولويات الفريق ونقاط العمل
Préparation figée le {0} · {1}|Preparation locked on {0} · {1}|تم تثبيت التحضير في {0} · {1}
avant résultat saisi|before the result was entered|قبل تسجيل النتيجة
rétrospective|retrospective|بأثر رجعي
Préparation non figée|Preparation unlocked|التحضير غير مثبّت
Version du dossier affichée|Current version|النسخة المعروضة من الملف
Feuille de match · score enregistré|Scoresheet · recorded score|ورقة المباراة · النتيجة المسجّلة
Le score du calendrier diffère. Vérifie les deux sources.|The schedule score differs. Check both sources.|نتيجة التقويم مختلفة. تحقّق من المصدرين.
Association à confirmer|Game link to confirm|ربط المباراة بحاجة إلى تأكيد
Plusieurs fiches ou une fiche non disponible : sélectionne la bonne rencontre.|Multiple records or a record is unavailable. Select the correct game.|توجد عدة بطاقات أو هناك بطاقة غير متاحة. اختر المباراة الصحيحة.
Calendrier · résultat enregistré|Schedule · recorded result|التقويم · النتيجة المسجّلة
Aucun score confirmé dans les sources|No confirmed score in the sources|لا توجد نتيجة مؤكدة في المصادر
Les résultats du calendrier sont contradictoires.|The schedule results conflict.|نتائج التقويم متعارضة.
Adaptation non renseignée|Adjustment not recorded|لم يُسجّل التعديل
Offensive|Offence|الهجوم
Défensive|Defence|الدفاع
Transition et rebond|Transition and rebounding|الانتقال والمتابعات
Points marqués : cible {0} (min.) · réel {1} · {2}|Points scored: target {0} (min.) · actual {1} · {2}|النقاط المسجّلة: الهدف {0} (الحد الأدنى) · الفعلي {1} · {2}
Points encaissés : cible {0} (max.) · réel {1} · {2}|Points allowed: target {0} (max.) · actual {1} · {2}|النقاط المستقبلة: الهدف {0} (الحد الأقصى) · الفعلي {1} · {2}
Objectif non fixé|No target set|لم يُحدّد الهدف
Non comparable|Not comparable|غير قابل للمقارنة
Atteint|Achieved|متحقق
Partiellement atteint|Partly achieved|متحقق جزئياً
Non atteint|Not achieved|غير متحقق
{0}/12 · {1}/5 titulaires · {2} (repère 200)|{0}/12 · {1}/5 starters · {2} (200-minute benchmark)|{0}/12 · {1}/5 أساسيين · {2} (مرجع 200 دقيقة)
{0} minutes prévues renseignées|{0} planned minutes recorded|{0} دقيقة مخططة مسجّلة
minutes prévues non renseignées|planned minutes not recorded|الدقائق المخططة غير مسجّلة
Titulaire|Starter|أساسي
Rotation|Rotation|تناوب
{0} · {1} · {2} · prévu {3} min · réel {4} min · {5} pts|{0} · {1} · {2} · planned {3} min · actual {4} min · {5} pts|{0} · {1} · {2} · المخطط {3} د · الفعلي {4} د · {5} نقاط
Rôle|Role|الدور
{0} cible {1} · réel {2} · {3}|{0} target {1} · actual {2} · {3}|{0} الهدف {1} · الفعلي {2} · {3}
Points (min.)|Points (min.)|النقاط (حد أدنى)
Minutes (min.)|Minutes (min.)|الدقائق (حد أدنى)
Rebonds (min.)|Rebounds (min.)|المتابعات (حد أدنى)
Passes décisives (min.)|Assists (min.)|التمريرات الحاسمة (حد أدنى)
Pertes de balle (max.)|Turnovers (max.)|الكرات المفقودة (حد أقصى)
{0} · écart {1}|{0} · margin {1}|{0} · الفارق {1}
Objectifs collectifs|Team goals|الأهداف الجماعية
Points positifs|Highlights|النقاط الإيجابية
À corriger|Areas to improve|نقاط للتصحيح
Les indicateurs non documentés sont représentés par —. Le dossier n’est pas une convocation officielle.|— means an indicator was not recorded. This file does not serve as the official call-up list.|الرمز — يعني أن المؤشر غير مسجّل. هذا الملف ليس قائمة الاستدعاء الرسمية.
Même journée, scores contradictoires — à vérifier|Same round, conflicting scores — check the records|الجولة نفسها، نتائج متعارضة — يلزم التحقق
Autre date de la même journée — non comptée|Another date for the same round — excluded from totals|تاريخ آخر للجولة نفسها — غير محتسب
Forfait — exclu des moyennes|Forfeit — excluded from averages|انسحاب — غير محتسب في المتوسطات
Rencontre à venir|Upcoming game|مباراة قادمة
Score non renseigné|Score not recorded|النتيجة غير مسجّلة
Fiches ou scores contradictoires — à vérifier|Conflicting records or scores — check both sources|بطاقات أو نتائج متعارضة — تحقّق من المصادر
Situation spéciale|Special situation|حالة خاصة
Individuel|Individual|فردي
{0} · {1} dossiers et {2} versions.|{0} · {1} files and {2} versions.|{0} · {1} ملف و{2} نسخة.
Responsabilités actives : {0} · Missions ouvertes : {1} · Retards : {2} · Réunions à venir : {3} · Décisions à suivre : {4}|Active responsibilities: {0} · Open tasks: {1} · Overdue: {2} · Upcoming meetings: {3} · Decisions to follow up: {4}|المسؤوليات النشطة: {0} · المهام المفتوحة: {1} · المتأخرة: {2} · الاجتماعات المقبلة: {3} · القرارات للمتابعة: {4}
{0} dossier(s) correspondant aux filtres affichés.|{0} file(s) match the current filters.|{0} ملف يطابق التصفية الحالية.
Version|Version|النسخة
Lié à|Linked to|مرتبط بـ
Compte rendu|Report back|محضر
Inactive|Inactive|غير نشطة
À faire / prévue|To do / scheduled|مطلوبة / مبرمجة
Terminée / validée|Completed / approved|مكتملة / معتمدة
Archivée|Archived|مؤرشفة
Archivée / annulée|Archived / cancelled|مؤرشفة / ملغاة
Équipe entière|Entire team|الفريق بأكمله
Destinataires sélectionnés|Selected recipients|المستلمون المحدّدون
{0} · {1} publication(s) correspondant aux filtres.|{0} · {1} post(s) match the filters.|{0} · {1} منشور يطابق التصفية.
Confirmations explicites dans l’application. Les réponses aux convocations ne modifient pas les présences.|Acknowledgements are recorded in the app. Call-up responses do not change attendance.|تُسجّل التأكيدات في التطبيق. لا تغيّر الردود على الاستدعاءات سجل الحضور.
Publié le|Published on|تاريخ النشر
Rendez-vous|Meeting point or time|موعد اللقاء
{0} confirmation(s) du staff ; effectif non figé.|{0} staff acknowledgement(s). The staff list can still change.|{0} تأكيد من الطاقم. قائمة الطاقم قابلة للتغيير.
Lectures : {0}/{1} · Non reliés à l’envoi : {2}|Read: {0}/{1} · No linked account at send time: {2}|القراءات: {0}/{1} · دون حساب مرتبط وقت الإرسال: {2}
Disponibles {0} / Indisponibles {1} / Attente {2}|Available {0} / Unavailable {1} / Pending {2}|متاحون {0} / غير متاحين {1} / بانتظار الرد {2}
Lu|Read|مقروء
Non confirmé|Unconfirmed|غير مؤكّد
Indisponible|Unavailable|غير متاح
Sans réponse|No response|دون رد
non relié à l’envoi|no linked account at send time|دون حساب مرتبط وقت الإرسال
Filtre les publications avant d’exporter.|Filter the posts before exporting.|صفِّ المنشورات قبل التصدير.
Indicateurs du périmètre|Indicators for this selection|مؤشرات النطاق
Matchs renseignés|Games entered|المباريات المسجّلة
Tentatives non suivies|Attempts untracked|المحاولات غير مسجّلة
Historique|History|السجل
Méthode et confidentialité|Method and privacy|المنهجية والخصوصية
Poste non renseigné|Position not recorded|المركز غير مسجّل
Toutes les rencontres distinctes|All distinct games|جميع المباريات غير المكررة
Match A non choisi|Game A not selected|المباراة أ غير محددة
Match B non choisi|Game B not selected|المباراة ب غير محددة
Cartographie des tirs (relevé privé)|Shot chart (private record)|خريطة التصويب (سجل خاص)
{0}/{1} tirs localisés. Les lancers francs ne sont pas cartographiés.|{0}/{1} shots charted. Free throws are excluded from the chart.|{0}/{1} تصويبة محددة الموقع. الرميات الحرة خارج الخريطة.
Les marqueurs de tirs sont saisis manuellement et peuvent être incomplets. Le score et les feuilles de match ne sont pas modifiés.|Shot locations are entered manually and may be incomplete. The score and scoresheets are unchanged.|تُسجل مواقع التصويب يدوياً وقد تكون ناقصة. تبقى النتيجة وأوراق التسجيل محفوظة.
Document privé : joueur concerné et staff autorisé.|Private document for the player and authorised staff.|وثيقة خاصة باللاعب المعني والطاقم المخوّل.
eFG = (tirs réussis + 0,5 × tirs à 3 pts réussis) / tentatives à 2 et 3 pts.|eFG = (made field goals + 0.5 × made three-pointers) / field goal attempts.|eFG = (التصويبات الناجحة + 0.5 × الثلاثيات الناجحة) ÷ إجمالي محاولات النقطتين والثلاث نقاط.
Évaluation = points + rebonds + passes + interceptions + contres − tirs manqués − lancers francs manqués − pertes de balle. Calculée uniquement si les tirs sont détaillés, les minutes positives et les points cohérents. Les zéros du boxscore peuvent refléter une statistique non suivie.|Efficiency = points + rebounds + assists + steals + blocks − missed field goals − missed free throws − turnovers. Requires shot details, positive minutes and consistent points. Zero may indicate an untracked statistic.|التقييم = النقاط + المتابعات + التمريرات الحاسمة + قطع الكرة + الصدات − التصويبات الضائعة − الرميات الحرة الضائعة − الكرات المفقودة. يتطلب تفاصيل التصويب ودقائق لعب موجبة ونقاطاً متسقة. قد يعني الصفر أن الإحصاء لم يسجّل.
Les rebonds défensifs, interceptions et contres décrivent les actions enregistrées, pas un rating défensif par possession. — = donnée indisponible.|Defensive rebounds, steals and blocks describe recorded events. — indicates unavailable data.|المتابعات الدفاعية وقطع الكرة والصدات أحداث مسجّلة. الرمز — يعني أن البيانات غير متاحة.
Charge journalière|Daily load|الحمل اليومي
Charge journalière (UA)|Daily load (AU)|الحمل اليومي (وحدة تقديرية)
Charge renseignée|Recorded load|الحمل المسجّل
RPE moyen déclaré|Average reported RPE|متوسط الجهد المدرك المبلّغ
Relevés individuels de séance|Individual session records|السجلات الفردية للحصص
Observation sportive|Coaching observation|ملاحظة رياضية
Aucun relevé enregistré.|No records saved.|لا توجد سجلات محفوظة.
Aucun ressenti enregistré.|No self-report saved.|لا يوجد تقييم ذاتي محفوظ.
Annulé, conservé|Cancelled, retained|ملغى ومحفوظ
Ambiguïté — exclu du cumul|Ambiguous — excluded from totals|ملتبس — مستبعد من المجموع
Charge incomplète|Incomplete load data|بيانات الحمل ناقصة
Fatigue|Fatigue|التعب
Sommeil|Sleep|النوم
Récupération|Recovery|الاستشفاء
Relevés enregistrés uniquement · document privé (staff autorisé et personne concernée).|Saved records only · private document for authorised staff and the player.|السجلات المحفوظة فقط · وثيقة خاصة بالطاقم المخوّل واللاعب المعني.
Charge sRPE = durée individuelle réellement effectuée (minutes) × RPE déclaré (0–10). Le cumul porte uniquement sur les relevés complets et non ambigus. Les données manquantes ne sont pas assimilées à zéro.|sRPE load = actual individual minutes × reported RPE (0–10). Totals use complete, unambiguous records only. Missing values are not counted as zero.|حمل sRPE = الدقائق الفردية الفعلية × الجهد المدرك المبلّغ (0–10). المجموع من السجلات المكتملة والواضحة فقط. لا تُحسب القيم المفقودة صفراً.
Fatigue : 1 faible à 5 élevée. Sommeil : 1 mauvais à 5 très bon. Récupération perçue : 1 faible à 5 très bonne. Valeurs déclaratives saisies par le coach, sans diagnostic ni score de risque.|Fatigue: 1 low to 5 high. Sleep: 1 poor to 5 very good. Perceived recovery: 1 low to 5 very good. The coach records self-reports for monitoring, without diagnosis or risk scoring.|التعب: 1 منخفض إلى 5 مرتفع. النوم: 1 سيئ إلى 5 جيد جداً. الاستشفاء المدرك: 1 ضعيف إلى 5 جيد جداً. يسجل المدرب التقييمات الذاتية دون تشخيص أو تقييم للمخاطر.
La disponibilité, les présences, le planning et le suivi médical ne sont pas modifiés. Le coach conserve la décision finale.|Availability, attendance, schedules and medical follow-up stay unchanged. The coach makes the final decision.|تبقى الجاهزية والحضور والبرنامج والمتابعة الطبية محفوظة. القرار النهائي للمدرب.
Score du journal|Log score|نتيجة السجل
Score officiel|Official score|النتيجة الرسمية
Match confirmé terminé|Game confirmed complete|نهاية المباراة مؤكدة
En cours / partiel|In progress / partial|جارٍ / جزئي
Brouillon local non synchronisé.|Local draft pending sync.|مسودة محلية بانتظار المزامنة.
Journal synchronisé (ou vierge).|Log synced or empty.|السجل متزامن أو فارغ.
Feuille officielle inchangée.|Official scoresheet unchanged.|ورقة التسجيل الرسمية محفوظة.
Temps couvert|Time covered|الوقت المغطى
Possessions relevées|Recorded possessions|الاستحواذات المسجّلة
couverture non confirmée|coverage unconfirmed|التغطية غير مؤكدة
Aucune période commencée.|No period started.|لم تبدأ أي فترة.
Aucune action enregistrée.|No events recorded.|لا توجد أحداث مسجّلة.
{0} sort · {1} entre|{0} out · {1} in|خروج {0} · دخول {1}
annulée, conservée|voided, retained|ملغاة ومحفوظة
{0} restant|{0} remaining|المتبقي {0}
(200 dernières actions sur {0})|(last 200 of {0} events)|(آخر 200 حدث من {0})
Méthode|Method|المنهجية
Journal déclaratif privé. Les actions oubliées ne sont pas déduites. Possessions à confirmer pour toute la période. Historique intégral dans l’export JSON. Le +/- décrit un écart collectif et non une note individuelle.|Private event log. Missing events remain unrecorded. Confirm possessions for the entire period. Full history is available in the JSON export. Plus/minus reflects team scoring margin.|سجل أحداث خاص. تبقى الأحداث المفقودة غير مسجّلة. أكّد الاستحواذات للفترة كاملة. السجل الكامل في تصدير JSON. يعكس زائد/ناقص فارق نقاط الفريق.
Panier 2 pts|Made two-pointer|تصويبة نقطتين ناجحة
Panier 3 pts|Made three-pointer|تصويبة ثلاثية ناجحة
LF réussi|Made free throw|رمية حرة ناجحة
LF raté|Missed free throw|رمية حرة ضائعة
Tir 2 pts raté|Missed two-pointer|تصويبة نقطتين ضائعة
Tir 3 pts raté|Missed three-pointer|تصويبة ثلاثية ضائعة
Rebond offensif|Offensive rebound|متابعة هجومية
Rebond défensif|Defensive rebound|متابعة دفاعية
Passe décisive|Assist|تمريرة حاسمة
Perte de balle|Turnover|فقدان الكرة
Possession nous|Our possession|استحواذ لفريقنا
Possession adverse|Opponent possession|استحواذ للمنافس
Indicateurs collectifs|Team indicators|المؤشرات الجماعية
Intervalles marquants|Key intervals|الفترات البارزة
Chronologie et observations|Timeline and observations|التسلسل الزمني والملاحظات
Match intégralement couvert|Full game covered|المباراة مغطاة بالكامل
Bilan partiel : seuls les intervalles renseignés sont inclus.|Partial report: includes recorded intervals only.|تقرير جزئي: يشمل الفترات المسجّلة فقط.
Source rotations|Rotation source|مصدر التناوب
version actuelle|current version|النسخة الحالية
version historique ou non confirmée|historical or unconfirmed version|نسخة تاريخية أو غير مؤكدة
Temps analysé|Time analysed|الوقت المحلّل
durée attendue|expected duration|المدة المتوقعة
Points observés|Recorded points|النقاط المسجّلة
Possessions déclarées|Recorded possessions|الاستحواذات المسجّلة
Couverture|Coverage|التغطية
Positif|Positive|الإيجابي
Négatif|Negative|السلبي
Aucune association couverte.|No lineup covered.|لا توجد تشكيلات مغطاة.
Aucun joueur couvert.|No players covered.|لا توجد فترات لاعبين مغطاة.
Exclu, conservé|Excluded, retained|مستبعد ومحفوظ
Score manquant|Score missing|النتيجة مفقودة
Aucun intervalle.|No intervals.|لا توجد فترات.
Document privé · scores relatifs aux périodes, relevés avant les changements · feuille de marque inchangée.|Private document · period scores recorded before substitutions · official scoresheet unchanged.|وثيقة خاصة · نتائج الفترات قبل التبديلات · ورقة التسجيل الرسمية محفوظة.
ORtg/DRtg : points pour 100 possessions connues. Le +/- est collectif. {0} version(s) précédente(s) exclue(s) du bilan.|ORtg/DRtg: points per 100 known possessions. Plus/minus is a team measure. {0} prior versions excluded.|ORtg/DRtg: نقاط لكل 100 استحواذ معلوم. زائد/ناقص مقياس جماعي. استُبعدت {0} نسخة سابقة.
Aucune donnée renseignée.|No data recorded.|لا توجد بيانات مسجّلة.
Aucune donnée exploitable.|No usable data.|لا توجد بيانات قابلة للاستخدام.
Lecture indisponible|Source unavailable|المصدر غير متاح
Score officiel enregistré|Official score recorded|سُجّلت النتيجة الرسمية
Score du journal terminé (non officiel)|Completed log score (unofficial)|نتيجة السجل المكتمل (غير رسمية)
Aucun score final enregistré|No final score recorded|لا توجد نتيجة نهائية مسجّلة
Score de référence : {0} · {1}|Reference score: {0} · {1}|النتيجة المرجعية: {0} · {1}
Égalité enregistrée · vérifier résultat|Tie recorded · verify the result|تعادل مسجّل · تحقّق من النتيجة
Résultat à confirmer|Result to confirm|النتيجة بحاجة إلى تأكيد
Feuille officielle|Official scoresheet|ورقة التسجيل الرسمية
Journal en direct|Live log|السجل المباشر
Rotations enregistrées|Saved rotations|التناوب المحفوظ
Préparation d’avant-match|Pre-game preparation|التحضير قبل المباراة
Statistiques officielles individuelles|Official player statistics|الإحصائيات الفردية الرسمية
{0} fiche(s) exploitables · {1} fiche(s) non comparables|{0} usable records · {1} records excluded from comparisons|{0} بطاقة صالحة · {1} بطاقة غير قابلة للمقارنة
Score divergent : vérifier la feuille officielle et le journal. Aucun rapprochement automatique.|Scores differ. Check the official sheet and the log. No automatic reconciliation was applied.|النتائج مختلفة. تحقّق من الورقة الرسمية والسجل. لم تُطبّق مطابقة تلقائية.
Confirmer le score sur la feuille officielle avant validation du résultat.|Confirm the score on the official sheet before validating the result.|أكّد النتيجة في الورقة الرسمية قبل اعتمادها.
Journal direct absent ou partiel : les actions manquantes ne sont pas reconstituées.|The live log is missing or incomplete. Missing events remain unrecorded.|السجل المباشر مفقود أو جزئي. تبقى الأحداث المفقودة غير مسجّلة.
Possessions non confirmées sur toutes les périodes : ratings du journal non calculés.|Possessions are unconfirmed for some periods. Log ratings were not calculated.|الاستحواذات غير مؤكدة في بعض الفترات. لم تُحسب مؤشرات السجل.
L’analyse d’efficacité ne correspond pas à la version actuelle des rotations. Vérifier sa source.|Efficiency analysis uses a different rotation version. Check the source.|يستخدم تحليل الفعالية نسخة مختلفة من التناوب. تحقّق من المصدر.
Score de l’efficacité collective différent du score de référence. Vérifier les bornes.|The team efficiency score differs from the reference score. Check the interval boundaries.|نتيجة الفعالية الجماعية تختلف عن النتيجة المرجعية. تحقّق من حدود الفترات.
Chronologie des rotations différente du journal terminé : comparer les relevés, sans écrasement.|The rotations timeline differs from the completed log. Compare the records while keeping both versions.|يختلف تسلسل التناوب عن السجل المكتمل. قارن السجلين مع الاحتفاظ بالنسختين.
Rotations du journal non transférables automatiquement : vérifier la chronologie.|Log rotations could not be transferred automatically. Check the timeline.|تعذّر نقل التناوب تلقائياً من السجل. تحقّق من التسلسل الزمني.
Associer le dossier avant-match à cette rencontre pour comparer ses objectifs.|Link the pre-game report to this game to compare its goals.|اربط ملف ما قبل المباراة بهذه المباراة لمقارنة أهدافها.
Préparation non figée avant résultat : comparaison informative, pas une validation rétrospective.|Preparation was unlocked when the result was entered. The comparison is for reference only.|لم يُثبّت التحضير قبل تسجيل النتيجة. المقارنة للاستئناس فقط.
Marque individuelle officielle renseignée {0} pts, score équipe {1} pts : vérifier les fiches.|Official player scoring totals {0} pts; team score {1} pts. Check the records.|مجموع نقاط اللاعبات الرسمية {0}، ونتيجة الفريق {1}. تحقّق من البطاقات.
Aucune préparation explicitement liée ; aucun objectif inventé.|No preparation report is linked. No goals were inferred.|لا يوجد ملف تحضير مرتبط. لم تُفترض أي أهداف.
Aucune statistique individuelle exploitable.|No usable player statistics.|لا توجد إحصائيات فردية قابلة للاستخدام.
Aucun écart identifié dans les sources exploitables. La validation sportive reste au staff.|No discrepancy found in usable sources. The staff validates the result.|لم يُعثر على اختلاف في المصادر الصالحة. يعتمد الطاقم النتيجة.
Le +/− et les ratios décrivent des relevés, pas une note individuelle. Les éléments qualitatifs non observés restent à évaluer par le coach.|Plus/minus and ratios describe recorded events. The coach assesses qualitative factors separately.|يصف زائد/ناقص والنسب الأحداث المسجّلة. يقيّم المدرب العوامل النوعية بشكل منفصل.
Points de contrôle pour le staff|Staff checks|نقاط التحقق للطاقم
Objectifs et plan de jeu|Goals and game plan|الأهداف وخطة اللعب
Rotations et efficacité collective|Rotations and team efficiency|التناوب والفعالية الجماعية
Résultats et présences arrêtés au {0} ; effectif et objectifs : état actuel.|Results and attendance through {0}. Roster and goals reflect the current state.|النتائج والحضور حتى {0}. قائمة اللاعبات والأهداف تعكس الوضع الحالي.
{0} · {1} matchs · {2} V – {3} D · {4} / {5} pts par match|{0} · {1} games · {2} W – {3} L · {4} / {5} pts per game|{0} · {1} مباراة · {2} فوز – {3} خسارة · {4} / {5} نقطة لكل مباراة
Comparaison des deux blocs de cinq matchs disponible à partir de dix résultats non ambigus.|Two five-game blocks can be compared once ten unambiguous results are available.|تتوفر مقارنة مجموعتين من خمس مباريات عند تسجيل عشر نتائج واضحة.
Résultats officiels|Official results|النتائج الرسمية
Échéances|Upcoming events|المواعيد المقبلة
Assiduité et préparation|Attendance and preparation|المواظبة والتحضير
Points à vérifier|Checks|نقاط التحقق
Charge et récupération|Load and recovery|الحمل والاستشفاء
Présences ou séances indisponibles.|Attendance or session data unavailable.|بيانات الحضور أو الحصص غير متاحة.
Taux de présence non calculable.|Attendance rate unavailable.|لا يمكن حساب نسبة الحضور.
Préparations non disponibles.|Preparation records unavailable.|ملفات التحضير غير متاحة.
Évaluations non disponibles.|Evaluations unavailable.|التقييمات غير متاحة.
Objectifs non disponibles.|Goals unavailable.|الأهداف غير متاحة.
Relevés de charge ou séances sources indisponibles.|Load records or source sessions unavailable.|سجلات الحمل أو الحصص المصدرية غير متاحة.
Efficacité non calculable.|Efficiency unavailable.|لا يمكن حساب الفعالية.
Aucun écart détecté dans les sources exploitables. La décision sportive appartient au staff.|No discrepancy found in usable sources. The staff makes the sporting decision.|لم يُعثر على اختلاف في المصادر الصالحة. القرار الرياضي للطاقم.
Certaines sources sont indisponibles : les indicateurs associés ne doivent pas être interprétés comme zéro.|Some sources are unavailable. Their indicators should be treated as missing.|بعض المصادر غير متاحة. تُعامل مؤشراتها على أنها مفقودة.
{0} séance(s) d’entraînement distincte(s) enregistrée(s).|{0} distinct training sessions recorded.|سُجّلت {0} حصة تدريبية غير مكررة.
Les valeurs non renseignées ne sont pas des charges nulles.|Missing loads are left blank.|تبقى قيم الحمل المفقودة فارغة.
Bilan : {0} V / {1} D / {2} F ; {3} pts ; {4}/{5} matchs.|Record: {0} W / {1} L / {2} forfeits · {3} pts · {4}/{5} games.|الحصيلة: {0} فوز / {1} خسارة / {2} انسحاب · {3} نقطة · {4}/{5} مباراة.
{0}/{1} résultats enregistrés. {2} doublon(s) rapproché(s).|{0}/{1} results recorded. {2} duplicate records matched.|{0}/{1} نتيجة مسجّلة. تمت مطابقة {2} سجل مكرر.
Barème 2 / 1 / 0 / −1. Points et rang indicatifs ; départage général non officiel.|Scoring: 2 / 1 / 0 / −1. Points and rank are provisional. The overall tiebreak is unofficial.|سلم النقاط: 2 / 1 / 0 / −1. النقاط والترتيب استرشاديان. معيار كسر التعادل غير رسمي.
{0} · {1} J · {2} V / {3} D / {4} F · {5} pts · PF/PC moy. {6}/{7} ({8})|{0} · {1} GP · {2} W / {3} L / {4} F · {5} pts · Avg PF/PA {6}/{7} ({8})|{0} · {1} مباراة · {2} فوز / {3} خسارة / {4} انسحاب · {5} نقطة · متوسط له/عليه {6}/{7} ({8})
Aller|First leg|الذهاب
Retour|Second leg|الإياب
Hors format|Outside format|خارج الصيغة
Non joué|Not played|لم تُلعب
Aucune incohérence détectée dans les données lues.|No inconsistency found in the loaded data.|لم يُكتشف أي تعارض في البيانات المقروءة.
Résultats complets selon le format choisi.|Complete results for the selected format.|النتائج مكتملة وفق الصيغة المختارة.
Classement calculé provisoire — résultats disponibles uniquement.|Provisional standings based on available results.|الترتيب المؤقت حسب النتائج المتاحة.
Aucune saisie modifiée.|No entries changed.|لم تُعدّل أي إدخالات.
Simulation suspendue : vérifie les anomalies et le format du championnat.|Simulation paused. Check the issues and the league format.|المحاكاة معلّقة. تحقّق من المشكلات وصيغة البطولة.
{0} match(s) théorique(s) restants · {1} à {2} points finaux sans nouveau forfait ni pénalité.{3}|{0} theoretical remaining games · {1} to {2} final points with no further forfeits or penalties.{3}|{0} مباراة متبقية نظرياً · من {1} إلى {2} نقطة نهائية دون انسحابات أو عقوبات جديدة.{3}
Objectif {0} pts hors de portée dans ces hypothèses.|The {0}-point target is out of reach under these assumptions.|هدف {0} نقطة غير قابل للتحقيق وفق هذه الفرضيات.
Pour atteindre {0} pts : au moins {1} victoire(s) sur {2}.|To reach {0} pts: at least {1} wins from {2} games.|لبلوغ {0} نقطة: {1} انتصار على الأقل من {2} مباراة.
{0} fiche(s) exploitable(s)|{0} usable records|{0} بطاقة صالحة
{0} rencontre(s) dans le périmètre|{0} games in scope|{0} مباراة ضمن النطاق
eFG · adresse ajustée|eFG · effective shooting|eFG · نسبة التصويب الفعالة
{0}/{1} tirs, {2} fiche(s)|{0}/{1} shots, {2} records|{0}/{1} تصويبة، {2} بطاقة
Tentatives 2 et 3 points non suivies|Two- and three-point attempts untracked|محاولات النقطتين والثلاث نقاط غير مسجّلة
Lancers francs|Free throws|الرميات الحرة
{0}/{1} · {2} fiche(s)|{0}/{1} · {2} records|{0}/{1} · {2} بطاقة
Évaluation / match|Efficiency per game|التقييم لكل مباراة
Passes / pertes|Assists / turnovers|التمريرات الحاسمة / فقدان الكرة
{0} PD / {1} BP · {2} fiche(s)|{0} AST / {1} TO · {2} records|{0} تمريرة حاسمة / {1} كرة مفقودة · {2} بطاقة
Données non suivies|Data untracked|البيانات غير مسجّلة
Rebonds défensifs / match|Defensive rebounds per game|المتابعات الدفاعية لكل مباراة
Interceptions / match|Steals per game|الاستحواذات الدفاعية لكل مباراة
Contres / match|Blocks per game|الصدات لكل مباراة
Cartographies indisponibles : aucune écriture autorisée. Actualise pour réessayer.|Shot charts unavailable. Editing is disabled. Refresh to try again.|خرائط التصويب غير متاحة. التعديل متوقف. حدّث للمحاولة مجدداً.
{0} · {1}/{2} tirs localisés{3}{4}. {5} Les lancers francs ne sont pas cartographiés.|{0} · {1}/{2} shots charted{3}{4}. {5} Free throws are excluded from the chart.|{0} · {1}/{2} تصويبة محددة الموقع{3}{4}. {5} الرميات الحرة خارج الخريطة.
Relevé du match sélectionné|Selected game chart|خريطة المباراة المختارة
Relevés cumulés enregistrés dans ce compte|Combined charts saved in this account|الخرائط المجمّعة المحفوظة في هذا الحساب
· derniers 1 500 marqueurs affichés|· last 1,500 markers displayed|· عُرضت آخر 1500 علامة
· modifications non enregistrées|· unsaved changes|· تغييرات غير محفوظة
Aucun tir localisé pour ce périmètre.|No shots charted for this selection.|لا توجد تصويبات محددة الموقع في هذا النطاق.
Les pourcentages par zone sont calculés uniquement à partir des positions réellement relevées, et non à partir des statistiques globales de l’équipe.|Zone percentages use only shot locations recorded on the chart.|تُحسب نسب المناطق من مواقع التصويبات المسجّلة على الخريطة فقط.
Cartographie non confirmée.|Shot chart unconfirmed.|خريطة التصويب غير مؤكدة.
Les tentatives officielles à 2 et 3 points ne sont pas exploitables pour comparer ce relevé.|Official two- and three-point attempts are unavailable for this comparison.|محاولات النقطتين والثلاث نقاط الرسمية غير صالحة لهذه المقارنة.
Feuille de match (2 et 3 pts) : {0}/{1} · Relevé cartographique : {2}/{3}. {4}|Scoresheet (2 and 3 pts): {0}/{1} · Shot chart: {2}/{3}. {4}|ورقة التسجيل (نقطتان وثلاث نقاط): {0}/{1} · الخريطة: {2}/{3}. {4}
Les totaux coïncident, sans preuve que toutes les positions sont exactes.|Totals match. Individual positions still need verification.|الإجماليات متطابقة. تبقى المواقع الفردية بحاجة إلى تحقق.
Totaux différents : le relevé peut être incomplet. Aucune correction automatique.|Totals differ. The chart may be incomplete. No automatic correction was applied.|الإجماليات مختلفة. قد تكون الخريطة ناقصة. لم يُطبّق أي تصحيح تلقائي.
{0} : {1} → {2} · écart {3}|{0}: {1} → {2} · difference {3}|{0}: {1} → {2} · الفارق {3}
{0} charge(s) complète(s) / {1} relevé(s) non ambigus|{0} complete load entries / {1} unambiguous records|{0} حمل مكتمل / {1} سجل واضح
Durée individuelle|Individual duration|المدة الفردية
{0} durée(s) renseignée(s)|{0} durations recorded|{0} مدة مسجّلة
{0} renseignement(s), moyenne simple|{0} entries, simple average|{0} إدخال، متوسط بسيط
Présences sans charge complète|Attendance without complete load|حضور دون حمل مكتمل
Présences indisponibles|Attendance unavailable|الحضور غير متاح
{0} séance(s) avec présence confirmée|{0} sessions with confirmed attendance|{0} حصة بحضور مؤكد
Dernière fatigue|Latest fatigue|آخر تقييم للتعب
{0} · 5 = élevée|{0} · 5 = high|{0} · 5 = مرتفع
Aucun ressenti enregistré|No self-report saved|لا يوجد تقييم ذاتي محفوظ
Dernière récupération|Latest recovery|آخر تقييم للاستشفاء
{0} · 5 = très bonne|{0} · 5 = very good|{0} · 5 = جيد جداً
Indisponible déclarée|Reported unavailable|عدم جاهزية مُبلّغ
Disponible déclarée|Reported available|جاهزية مُبلّغة
{0} · données jusqu’au {1}|{0} · data through {1}|{0} · البيانات حتى {1}
Disponibilité|Availability|الجاهزية
Indicateurs|Indicators|المؤشرات
· {0} charge(s) complète(s)|· {0} complete load entries|· {0} حمل مكتمل
· non renseignée|· not recorded|· غير مسجّلة
Possessions déclarées : nous {0} ; adversaire {1} · couverture {2}/{3} et {4}/{5}|Recorded possessions: ours {0}; opponent {1} · coverage {2}/{3} and {4}/{5}|الاستحواذات المسجّلة: لنا {0}، للمنافس {1} · التغطية {2}/{3} و{4}/{5}
Plus/minus individuel|Individual plus/minus|زائد/ناقص فردي
{0} · {1} → {2} · {3} · poss. {4} / {5}{6}|{0} · {1} → {2} · {3} · possessions {4} / {5}{6}|{0} · {1} → {2} · {3} · الاستحواذات {4} / {5}{6}
écart {0}|margin {0}|الفارق {0}
non renseigné|not recorded|غير مسجّل
Statistiques individuelles|Individual statistics|الإحصائيات الفردية
{0} · {1} · Pts {2} · LF {3} · 2pts {4} · 3pts {5} · RO {6} · RD {7} · PD {8} · INT {9} · CTR {10} · BP {11} · F {12} · +/- {13}|{0} · {1} · PTS {2} · FT {3} · 2PT {4} · 3PT {5} · ORB {6} · DRB {7} · AST {8} · STL {9} · BLK {10} · TO {11} · PF {12} · +/- {13}|{0} · {1} · نقاط {2} · حرة {3} · نقطتان {4} · ثلاثية {5} · متابعة هجومية {6} · متابعة دفاعية {7} · تمرير حاسم {8} · قطع {9} · صد {10} · فقدان {11} · أخطاء {12} · +/- {13}
Chronologie{0}|Timeline{0}|التسلسل الزمني{0}
Non enregistré / non lié|Unsaved or unlinked|غير محفوظ أو غير مرتبط
Version non reconnue ou en double|Unrecognised or duplicate version|نسخة غير معروفة أو مكررة
Source modifiée depuis le relevé|Source changed since recording|تغيّر المصدر منذ التسجيل
Enregistré|Saved|محفوظ
{0} · relevé {1} · {2}|{0} · recorded {1} · {2}|{0} · المسجّل {1} · {2}
Score {0}|Score {0}|النتيجة {0}
{0} · {1} · {2} couvert{3}|{0} · {1} · {2} covered{3}|{0} · {1} · {2} مغطّى{3}
Terminé|Complete|مكتمل
· ÉCART avec score officiel|· differs from official score|· يختلف عن النتيجة الرسمية
terminées|complete|مكتملة
partielles|partial|جزئية
Source rotations concordante|Rotation source matches|مصدر التناوب مطابق
Source rotations absente ou différente|Rotation source missing or different|مصدر التناوب مفقود أو مختلف
couverture complète|complete coverage|تغطية كاملة
couverture partielle|partial coverage|تغطية جزئية
{0} · liaison explicite à la rencontre|{0} · explicitly linked to the game|{0} · مرتبط بالمباراة صراحةً
Figée avant résultat saisi|Locked before result entry|مثبّتة قبل تسجيل النتيجة
Figée rétrospectivement|Locked retrospectively|مثبّتة بأثر رجعي
Non figée|Unlocked|غير مثبّتة
Écart du score de référence|Reference score margin|فارق النتيجة المرجعية
Temps couvert en direct|Live time covered|الوقت المغطّى مباشرةً
Non confirmé complet|Unconfirmed or incomplete|غير مؤكّد الاكتمال
ORtg du journal|Log ORtg|ORtg للسجل
Pts / 100 possessions|Pts per 100 possessions|نقاط لكل 100 استحواذ
DRtg du journal|Log DRtg|DRtg للسجل
Pts encaissés / 100 possessions|Points allowed per 100 possessions|نقاط مستقبلة لكل 100 استحواذ
{0} : {1} – {2} · écart {3}|{0}: {1} – {2} · margin {3}|{0}: {1} – {2} · الفارق {3}
Objectifs collectifs : {0}|Team goals: {0}|أهداف الفريق: {0}
Non renseignés|Not recorded|غير مسجّلة
Points marqués (min.) : {0}|Points scored (min.): {0}|النقاط المسجّلة (الحد الأدنى): {0}
Points encaissés (max.) : {0}|Points allowed (max.): {0}|النقاط المستقبلة (الحد الأقصى): {0}
Transition / rebond|Transition / rebounding|الانتقال / المتابعات
fiche officielle|official sheet|الورقة الرسمية
(score divergent)|(different score)|(نتيجة مختلفة)
· objectif : {0}|· goal: {0}|· الهدف: {0}
· observation staff : {0}|· staff observation: {0}|· ملاحظة الطاقم: {0}
Bilan saisi par le coach : {0}|Coach’s review: {0}|تقييم المدرب: {0}
Points positifs saisis : {0}|Recorded highlights: {0}|النقاط الإيجابية المسجّلة: {0}
Axes de travail saisis : {0}|Recorded areas to improve: {0}|محاور التحسين المسجّلة: {0}
Journal direct : actions saisies et non déduites|Live log: recorded events only|السجل المباشر: الأحداث المسجّلة فقط
Fiches officielles · sans fusion du journal|Official sheets · live log kept separate|الأوراق الرسمية · السجل المباشر منفصل
Fiches officielles : * valeur non exploitable = —|Official sheets: * unavailable value = —|الأوراق الرسمية: * قيمة غير متاحة = —
Rotations : {0} / {1} · {2} changements · {3}|Rotations: {0} / {1} · {2} substitutions · {3}|التناوب: {0} / {1} · {2} تبديل · {3}
Cinq le plus utilisé sur le temps couvert : {0} · {1}|Most-used lineup during recorded time: {0} · {1}|التشكيلة الأكثر استخداماً في الوقت المسجّل: {0} · {1}
Efficacité : {0} · {1} / {2} · {3}|Efficiency: {0} · {1} / {2} · {3}|الفعالية: {0} · {1} / {2} · {3}
source actuelle|current source|المصدر الحالي
source différente / absente|different or missing source|مصدر مختلف أو مفقود
complète|complete|كاملة
partielle|partial|جزئية
Score relevé {0} · ORtg {1} · DRtg {2} · Net {3}|Recorded score {0} · ORtg {1} · DRtg {2} · Net {3}|النتيجة المسجّلة {0} · ORtg {1} · DRtg {2} · الصافي {3}
Séquence au différentiel positif le plus élevé : {0} · {1}|Run with largest positive margin: {0} · {1}|الفترة ذات أكبر فارق إيجابي: {0} · {1}
Séquence au différentiel négatif le plus élevé : {0} · {1}|Run with largest negative margin: {0} · {1}|الفترة ذات أكبر فارق سلبي: {0} · {1}
Rencontres officielles|Official games|المباريات الرسمية
{0} résultat(s) retenu(s) · {1} groupe(s) ambigu(s) exclus|{0} results retained · {1} ambiguous groups excluded|{0} نتيجة معتمدة · {1} مجموعة ملتبسة مستبعدة
Calendrier partagé|Shared schedule|التقويم المشترك
{0} journée(s) enregistrée(s)|{0} rounds saved|{0} جولة مسجّلة
Effectif lié|Linked roster|القائمة المرتبطة
{0} fiche(s) liée(s) · {1} active(s)|{0} profiles linked · {1} active|{0} بطاقة مرتبطة · {1} نشطة
{0} statuts renseignés sur {1} couples séance / effectif actif actuel|{0} statuses entered across {1} session/current active player pairs|{0} حالة مسجّلة من {1} زوج بين الحصص واللاعبات النشطات حالياً
Statistiques officielles|Official statistics|الإحصائيات الرسمية
{0} ligne(s) lue(s), sans fusion des doublons|{0} rows read, duplicate records kept separate|قُرئت {0} صفوف مع إبقاء المكررات منفصلة
{0} approuvés · {1} en attente / révision|{0} approved · {1} pending or under review|{0} معتمدة · {1} معلّقة أو قيد المراجعة
Historique des objectifs|Goal history|سجل الأهداف
{0} relevé(s) lu(s)|{0} entries read|قُرئ {0} سجل
Préparations privées|Private preparation reports|ملفات التحضير الخاصة
Charge privée|Private load records|سجلات الحمل الخاصة
Journal direct privé|Private live log|السجل المباشر الخاص
Rotations privées|Private rotation reports|تقارير التناوب الخاصة
Efficacité privée|Private efficiency reports|تقارير الفعالية الخاصة
{0} dossier(s) lu(s) · {1} rejeté(s)|{0} files read · {1} rejected|قُرئ {0} ملف · رُفض {1}
{0} : {1} dossier(s) non reconnus ou en double exclus.|{0}: {1} unrecognised or duplicate files excluded.|{0}: استُبعد {1} ملف غير معروف أو مكرر.
{0} fiche(s) de rencontre en double regroupée(s) lorsque le score concorde.|{0} duplicate game records grouped where scores match.|جُمّعت {0} بطاقة مباراة مكررة عند تطابق النتيجة.
{0} résultat(s) sans UUID statistique unique : statistiques individuelles non fusionnées.|{0} results lack a unique statistics ID. Player statistics were kept separate.|{0} نتيجة دون معرّف إحصائي فريد. بقيت الإحصائيات الفردية منفصلة.
Scores différents entre calendrier et feuille officielle : {0}.|Schedule and official sheet scores differ: {0}.|تختلف نتائج التقويم والورقة الرسمية: {0}.
{0} résultat(s) uniquement au calendrier, non incorporé(s) au bilan officiel : {1}.|{0} schedule-only results excluded from the official summary: {1}.|استُبعدت {0} نتيجة موجودة في التقويم فقط من الملخص الرسمي: {1}.
{0} séance(s) de même date, horaire et type exclue(s) des présences et charges pour éviter un double comptage.|{0} duplicate sessions with the same date, time and type excluded from attendance and load totals.|استُبعدت {0} حصة مكررة لها التاريخ والوقت والنوع نفسها من مجاميع الحضور والحمل.
{0} statuts non confirmés pour l’effectif actif actuel ; une absence non renseignée n’est pas comptée comme injustifiée.|{0} statuses unconfirmed for the current active roster. Only recorded unjustified absences count.|{0} حالة غير مؤكدة للقائمة النشطة الحالية. تُحسب الغيابات غير المبررة المسجّلة فقط.
{0} objectif(s) actif(s) dont la date cible est dépassée. À revoir avec les personnes concernées.|{0} active goals past their target date. Review them with the people concerned.|{0} هدف نشط تجاوز موعده. راجعه مع المعنيين.
{0} proposition(s) d’objectif en attente / à réviser.|{0} proposed goals pending or needing review.|{0} مقترح هدف معلّق أو بحاجة للمراجعة.
Derniers relevés de progression contradictoires : valeurs concernées non comparées.|Latest progress records conflict. Affected values were excluded from comparisons.|تتعارض أحدث سجلات التقدم. استُبعدت القيم المعنية من المقارنة.
{0} identifiant(s) d’objectif en double exclus.|{0} duplicate goal IDs excluded.|استُبعد {0} معرّف هدف مكرر.
{0} fiche(s) de préparation au même créneau exclue(s).|{0} preparation records sharing the same slot excluded.|استُبعدت {0} بطاقة تحضير لنفس الموعد.
{0} préparation(s) passée(s) encore au statut prévu : bilan à confirmer.|{0} past preparations still marked planned. Confirm the results.|{0} ملف تحضير سابق ما زال مخططاً. أكّد النتائج.
{0} relevé(s) de charge équivoques ou hors séance synchronisée exclus.|{0} ambiguous load records or records without a synced session excluded.|استُبعد {0} سجل حمل ملتبس أو دون حصة متزامنة.
{0} présences confirmées sans charge complète minutes × RPE. Ce n’est pas une alerte médicale.|{0} confirmed attendances lack complete minutes × RPE data. This is a data-quality notice.|{0} حالة حضور مؤكدة دون بيانات مكتملة للدقائق × الجهد المدرك. هذا تنبيه لجودة البيانات.
{0} rencontre(s) avec données d’efficacité incomplètes ou divergentes exclue(s) des ratios.|{0} games with incomplete or conflicting efficiency data excluded from rating calculations.|استُبعدت {0} مباراة ببيانات فعالية ناقصة أو متعارضة من حساب المؤشرات.
{0} membre(s) actif(s) déclaré(s) indisponible(s) actuellement ; décision laissée au staff.|{0} active roster members are currently listed as unavailable. The staff decides.|{0} من أعضاء القائمة النشطة غير متاحين حالياً وفق السجل. القرار للطاقم.
{0} couple(s) match / joueur en double : fiches concernées exclues des statistiques individuelles.|{0} duplicate game/player pairs excluded from individual statistics.|استُبعد {0} زوج مباراة/لاعب مكرر من الإحصائيات الفردية.
{0} {1} : marque individuelle {2} / {3} points équipe.|{0} {1}: individual scoring {2} / {3} team points.|{0} {1}: النقاط الفردية {2} / {3} نقطة للفريق.
5 derniers matchs : {0} V – {1} D · {2} marqués / {3} encaissés par match. 5 précédents : {4} V – {5} D · {6} / {7}. Écart moyen marqué {8} ; encaissé {9}.|Last 5 games: {0} W – {1} L · {2} scored / {3} allowed per game. Previous 5: {4} W – {5} L · {6} / {7}. Change in averages: scored {8}; allowed {9}.|آخر 5 مباريات: {0} فوز – {1} خسارة · {2} مسجّلة / {3} مستقبلة لكل مباراة. الخمس السابقة: {4} فوز – {5} خسارة · {6} / {7}. تغير المتوسط: المسجّلة {8} والمستقبلة {9}.
Bilan des résultats|Results summary|ملخص النتائج
{0} matchs au score non ambigu|{0} games with unambiguous scores|{0} مباراة بنتيجة واضحة
Feuilles indisponibles|Scoresheets unavailable|أوراق التسجيل غير متاحة
Points marqués / match|Points scored per game|النقاط المسجّلة لكل مباراة
{0} pts cumulés|{0} total pts|{0} نقطة إجمالاً
Points encaissés / match|Points allowed per game|النقاط المستقبلة لكل مباراة
Présence renseignée|Recorded attendance|الحضور المسجّل
{0} / {1} statuts · couverture {2}|{0} / {1} statuses · coverage {2}|{0} / {1} حالة · التغطية {2}
Objectifs atteints|Goals achieved|الأهداف المحققة
Statut actuel des objectifs de la période|Current status of goals for the period|الحالة الحالية لأهداف الفترة
Charge d’entraînement renseignée|Recorded training load|حمل التدريب المسجّل
{0} relevés complets|{0} complete records|{0} سجل مكتمل
Effectif actif actuel : {0} présences (dont {1} retards) sur {2} statuts renseignés · {3} · couverture {4}.|Current active roster: {0} attendances (including {1} late arrivals) out of {2} recorded statuses · {3} · coverage {4}.|القائمة النشطة الحالية: {0} حالة حضور (منها {1} تأخر) من {2} حالة مسجّلة · {3} · التغطية {4}.
La couverture est calculée sur l’effectif actif actuel, pas un effectif historique reconstitué.|Coverage uses the current active roster.|تُحسب التغطية حسب القائمة النشطة الحالية.
{0} préparation(s) déclarée(s) réalisées · {1} annulées · {2} passées encore prévues.|{0} preparations marked complete · {1} cancelled · {2} past preparations still planned.|{0} تحضير مكتمل · {1} ملغى · {2} سابق ما زال مخططاً.
Durée réalisée renseignée : {0} min ({1} séances) · {2} fiches individuelles · technique {3}/5 · tactique {4}/5 · engagement {5}/5.|Recorded actual duration: {0} min ({1} sessions) · {2} individual records · technique {3}/5 · tactics {4}/5 · engagement {5}/5.|المدة الفعلية المسجّلة: {0} دقيقة ({1} حصة) · {2} بطاقة فردية · التقنية {3}/5 · التكتيك {4}/5 · الالتزام {5}/5.
{0} actifs · {1} atteints · {2} en pause · {3} propositions à traiter.|{0} active · {1} achieved · {2} paused · {3} proposals to review.|{0} نشطة · {1} محققة · {2} متوقفة · {3} مقترحات للمراجعة.
Statut actuel des objectifs dont les dates recoupent la période ; aucun historique rétrospectif supposé.|Current status of goals whose dates overlap the period. No historical status is inferred.|الحالة الحالية للأهداف التي تتداخل تواريخها مع الفترة. لم تُفترض حالة سابقة.
À revoir : {0} · {1} · échéance {2}|Review: {0} · {1} · due {2}|للمراجعة: {0} · {1} · الموعد {2}
Fiche liée|Linked profile|البطاقة المرتبطة
{0} · {1} · {2} · départ {3} / actuel {4} / cible {5}{6} · {7} · {8}|{0} · {1} · {2} · baseline {3} / current {4} / target {5}{6} · {7} · {8}|{0} · {1} · {2} · البداية {3} / الحالي {4} / الهدف {5}{6} · {7} · {8}
Progression non calculable|Progress unavailable|لا يمكن حساب التقدم
{0} de la cible|{0} of target|{0} من الهدف
{0} relevés complets sur {1} relevés valides · charge cumulée {2} UA (durée individuelle × RPE).|{0} complete records out of {1} valid records · total load {2} AU (individual time × RPE).|{0} سجل مكتمل من {1} سجل صالح · الحمل التراكمي {2} وحدة تقديرية (المدة الفردية × الجهد المدرك).
{0} relevés de récupération déclarée · aucune interprétation médicale.|{0} reported recovery entries · for monitoring only.|{0} سجل استشفاء مُبلّغ · للمتابعة فقط دون تفسير طبي.
Couverture non calculable.|Coverage unavailable.|لا يمكن حساب التغطية.
{0} présences renseignées sans charge complète.|{0} recorded attendances without complete load data.|{0} حالة حضور مسجّلة دون بيانات حمل مكتملة.
{0} / {1} matchs éligibles aux ratios pondérés · {2} via efficacité collective · {3} via journal direct.|{0} / {1} games eligible for weighted ratios · {2} from team efficiency · {3} from the live log.|{0} / {1} مباراة صالحة للمؤشرات الموزونة · {2} من الفعالية الجماعية · {3} من السجل المباشر.
ORtg {0} · DRtg {1} · Net {2} (points / 100 possessions).|ORtg {0} · DRtg {1} · Net {2} (points per 100 possessions).|ORtg {0} · DRtg {1} · الصافي {2} (نقاط لكل 100 استحواذ).
Uniquement les relevés complets, avec score officiel concordant et possessions confirmées.|Only complete records with matching official scores and confirmed possessions are included.|تُحتسب السجلات المكتملة فقط عند تطابق النتيجة الرسمية وتأكيد الاستحواذات.
· détail individuel ambigu|· unclear individual statistics|· إحصائيات فردية ملتبسة
{0} · {1} séances · présence {2} · couverture {3} · charge {4} UA ({5} relevés complets)|{0} · {1} sessions · attendance {2} · coverage {3} · load {4} AU ({5} complete records)|{0} · {1} حصة · الحضور {2} · التغطية {3} · الحمل {4} وحدة تقديرية ({5} سجل مكتمل)
{0} · {1} · {2} · {3} · présence {4} ({5} statuts) · {6} pts/m ({7} fiches) · Δ pts/m {8} · objectifs {9} · charge {10} UA · {11} évaluation(s)|{0} · {1} · {2} · {3} · attendance {4} ({5} statuses) · {6} PPG ({7} records) · PPG change {8} · goals {9} · load {10} AU · {11} evaluations|{0} · {1} · {2} · {3} · الحضور {4} ({5} حالة) · {6} نقطة لكل مباراة ({7} بطاقة) · تغير المعدل {8} · الأهداف {9} · الحمل {10} وحدة تقديرية · {11} تقييم
Actif|Active|نشط
Inactif|Inactive|غير نشط
journée ou équipes à préciser.|round or teams need clarification.|يجب تحديد الجولة أو الفريقين.
Saisie non retenue|Entry excluded|إدخال مستبعد
Date invalide|Invalid date|تاريخ غير صالح
Forfait ou pénalité invalide|Invalid forfeit or penalty|انسحاب أو عقوبة غير صالحة
Score incomplet ou invalide|Incomplete or invalid score|نتيجة ناقصة أو غير صالحة
Statut non joué avec score|Score recorded for a game marked not played|نتيجة مسجّلة لمباراة لم تُلعب
Statut non joué avec résultat ou sanction|Result or penalty recorded for a game marked not played|نتيجة أو عقوبة مسجّلة لمباراة لم تُلعب
Égalité : résultat final à confirmer|Tie: confirm the final result|تعادل: أكّد النتيجة النهائية
Score incompatible avec le résultat déclaré|Score conflicts with the declared result|النتيجة تتعارض مع النتيجة المعلنة
Résultat sans score ni décision|Result has no score or decision|نتيجة دون نقاط أو قرار
Résultat daté dans le futur|Result dated in the future|نتيجة بتاريخ مستقبلي
Résultats contradictoires|Conflicting results|نتائج متعارضة
Sanctions contradictoires|Conflicting penalties|عقوبات متعارضة
Dates de résultats contradictoires|Conflicting result dates|تواريخ نتائج متعارضة
ancien statut non joué ignoré : résultat identique confirmé par une autre saisie.|Previous unplayed status ignored: another entry confirms the same result.|تم تجاهل الحالة السابقة «لم تُلعب»: إدخال آخر يؤكد النتيجة نفسها.
marquée « Jouée » à 0–0 : résultat à confirmer, aucun point attribué.|Marked played at 0–0: confirm the result. No points awarded.|مسجّلة «ملعوبة» بنتيجة 0–0: أكّد النتيجة. لم تُمنح نقاط.
date programmée à confirmer.|scheduled date needs confirmation.|الموعد المبرمج يحتاج إلى تأكيد.
lieu à confirmer.|venue needs confirmation.|المكان يحتاج إلى تأكيد.
Deux adversaires pour la même équipe et journée|Two opponents listed for one team in the same round|منافسان لفريق واحد في الجولة نفسها
Format invalide : affichage provisoire pour 14 équipes.|Invalid format: provisional display for 14 teams.|صيغة غير صالحة: عرض مؤقت لـ14 فريقاً.
Plus d’équipes identifiées que le format choisi.|More teams than allowed by the selected format.|عدد الفرق أكبر من العدد في الصيغة المختارة.
Des journées dépassent le format aller-retour choisi.|Some rounds exceed the selected home-and-away format.|بعض الجولات تتجاوز صيغة الذهاب والإياب المختارة.
{0} match(s) sans score précis : points marqués et encaissés partiels.|{0} games without exact scores: points scored and allowed are incomplete.|{0} مباراة دون نتيجة دقيقة: النقاط المسجّلة والمستقبلة جزئية.
Indique un nombre d’équipes entre 2 et 14.|Enter between 2 and 14 teams.|أدخل عدداً بين فريقين و14 فريقاً.
Simulation suspendue : les feuilles de match n’ont pas pu être vérifiées.|Simulation paused because the scoresheets could not be verified.|المحاكاة معلّقة لتعذّر التحقق من أوراق التسجيل.
Progression|Progress|التطور
Reb|REB|متابعات
Éval|EFF|التقييم
Fiche|Profile|البطاقة
Aucun dossier enregistré.|No report saved.|لا يوجد ملف محفوظ.
{0} : {1} / {2} · ORtg {3} · DRtg {4}{5}|{0}: {1} / {2} · ORtg {3} · DRtg {4}{5}|{0}: {1} / {2} · ORtg {3} · DRtg {4}{5}
Journal direct{0}|Live log{0}|السجل المباشر{0}
terminé|complete|مكتمل
partiel|partial|جزئي
Préparation {0} · comparaison informative selon la source enregistrée.|Preparation {0} · comparison for reference based on the saved source.|التحضير {0} · مقارنة استرشادية حسب المصدر المسجّل.
figée avant résultat saisi|locked before result entry|مثبّت قبل تسجيل النتيجة
figée rétrospectivement|locked retrospectively|مثبّت بأثر رجعي
non figée|unlocked|غير مثبّت
journal direct enregistré{0}|recorded live log{0}|السجل المباشر المحفوظ{0}
{0} · minutes prévues {1} / relevées {2} ({3}){4}{5}{6}|{0} · planned minutes {1} / recorded {2} ({3}){4}{5}{6}|{0} · الدقائق المخططة {1} / المسجّلة {2} ({3}){4}{5}{6}
Joueuse / joueur|Player|اللاعبة / اللاعب
Temps|Time|الوقت
Reb.|REB|متابعات
INT|STL|قطع
CTR|BLK|صدات
Journal direct · {0}|Live log · {0}|السجل المباشر · {0}
Minutes*|Minutes*|الدقائق*
Reb.*|REB*|المتابعات*
PD*|AST*|تمريرات حاسمة*
BP*|TO*|كرات مفقودة*
Fiche {0}|Profile {0}|البطاقة {0}
Journal direct : {0} couvert · {1} de temps cumulé · possessions {2} / {3}{4} · ORtg {5} · DRtg {6}|Live log: {0} covered · {1} cumulative player time · possessions {2} / {3}{4} · ORtg {5} · DRtg {6}|السجل المباشر: {0} مغطّى · {1} وقت تراكمي · الاستحواذات {2} / {3}{4} · ORtg {5} · DRtg {6}
(confirmées)|(confirmed)|(مؤكدة)
(couverture non confirmée)|(coverage unconfirmed)|(التغطية غير مؤكدة)
{0} UA|{0} AU|{0} وحدة تقديرية
`;
  const catalog = new Map(rows.trim().split('\n').map(row => {
    const [fr, en, ar] = row.split('|');
    return [fr, {en, ar}];
  }));
  const languages = new Set(['fr', 'ar', 'en']);
  const key = 'coachpro-ui-language';
  let language = 'fr';
  try { const saved = localStorage.getItem(key); if (languages.has(saved)) language = saved; } catch (_) {}
  const normalize = s => s.trim().replace(/\s+/g, ' ');
  function translate(value, target = language) {
    if (typeof value !== 'string' || target === 'fr') return value;
    const core = normalize(value);
    const leading = value.match(/^\s*/)?.[0] || '';
    const trailing = value.match(/\s*$/)?.[0] || '';
    const direct = catalog.get(core)?.[target] || catalog.get(core.replaceAll("'", '’'))?.[target];
    if (direct) return leading + direct + trailing;
    const [, prefix = '', label = core, suffix = ''] = core.match(/^([^\p{L}\p{N}]*?)([\p{L}\p{N}].*?)( [▶›])?$/u) || [];
    const result = catalog.get(label)?.[target] || catalog.get(label.replaceAll("'", '’'))?.[target];
    return result ? leading + prefix + result + suffix + trailing : value;
  }

  function format(template, values, target = language) {
    return translate(template, target).replace(/\{(\d+)\}/g, (match, index) =>
      Object.hasOwn(values, index) ? String(values[index]) : match);
  }

  // Report labels are separate from scores, names, licences and authored notes.
  function reportLabel(value, target = language) {
    if (typeof value !== 'string' || target === 'fr') return value;
    const direct = translate(value, target);
    if (direct !== value) return direct;
    const numbered = value.match(/^(\d+\.\s+)(.+)$/u);
    return numbered ? numbered[1] + translate(numbered[2], target) : value;
  }

  function reportDate(value, options, target = language) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
    const date = new Date(value + 'T12:00:00Z');
    if (!Number.isFinite(date.valueOf())) return value;
    const locale = {fr:'fr-FR', en:'en-GB', ar:'ar-DZ'}[target] || 'fr-FR';
    return new Intl.DateTimeFormat(locale, {...options, timeZone:'UTC', numberingSystem:'latn'}).format(date);
  }

  // Translate known transport errors at display time only. Retrying and
  // authentication still use the original server response.
  function serverMessage(value,target) {
    const text=value.trim();
    const cases=[
      [/^(invalid login credentials|invalid credentials)\.?$/i,
        'Check your email address and password.','تحقّق من بريدك الإلكتروني وكلمة المرور.'],
      [/^email not confirmed\.?$/i,
        'Confirm your email address before signing in.','أكّد عنوان بريدك الإلكتروني قبل تسجيل الدخول.'],
      [/^(user already registered|user already exists)\.?$/i,
        'An account already exists for this email address.','يوجد حساب مرتبط بهذا البريد الإلكتروني بالفعل.'],
      [/^(jwt expired|token is expired|invalid jwt|invalid refresh token(?:: refresh token not found)?)\.?$/i,
        'Your session has expired. Sign in again.','انتهت الجلسة. سجّل الدخول مجدداً.'],
      [/^(failed to fetch|load failed|networkerror when attempting to fetch resource)\.?$/i,
        'Connection failed. Check your network and try again.','تعذّر الاتصال. تحقّق من الشبكة وأعد المحاولة.'],
      [/^(permission denied for table [\w.]+|new row violates row-level security policy for table "[\w.]+")\.?$/i,
        'Your account does not have permission for this action.','لا يملك حسابك صلاحية تنفيذ هذا الإجراء.'],
      [/^duplicate key value violates unique constraint "[\w.]+"\.?$/i,
        'A matching record already exists. Check the existing entry.','يوجد سجل مطابق بالفعل. تحقّق من السجل الموجود.']
    ];
    const found=cases.find(([pattern])=>pattern.test(text));
    return found?found[target==='ar'?2:1]:value;
  }

  function message(value, target = language) {
    const direct = translate(value, target);
    if (direct !== value || target === 'fr' || typeof value !== 'string') return direct;
    const prefixes = [
      ['Connexion impossible : ', 'Could not sign in: ', 'تعذر تسجيل الدخول: '],
      ['Création impossible : ', 'Could not create: ', 'تعذر الإنشاء: '],
      ['Lecture des fichiers · ', 'Reading files · ', 'جارٍ قراءة الملفات · '],
      ['Archive sélectionnée · ', 'Selected archive · ', 'الأرشيف المحدد · '],
      ['Activation non confirmée : ', 'Activation not confirmed: ', 'لم يتأكد التفعيل: '],
      ['Licence non modifiée : ', 'Licence unchanged: ', 'لم تُعدّل الرخصة: '],
      ['Match créé localement, synchronisation impossible : ', 'Game saved on this device. Sync failed: ', 'حُفظت المباراة على هذا الجهاز. تعذرت المزامنة: '],
      ['Enregistré ici — envoi au club impossible : ', 'Saved on this device. Sync to the club failed: ', 'حُفظ على هذا الجهاز. تعذرت المزامنة مع النادي: '],
      ['Score recalculé et enregistré : ', 'Score recalculated and saved: ', 'أُعيد حساب النتيجة وحفظها: '],
      ['Chargement du calendrier impossible : ', 'Could not load the schedule: ', 'تعذر تحميل التقويم: '],
      ['Sauvegardé à ', 'Saved at ', 'حُفظ في '],
    ];
    const prefix = prefixes.find(([fr]) => value.startsWith(fr));
    return prefix
      ? prefix[target === 'ar' ? 2 : 1] + serverMessage(value.slice(prefix[0].length),target)
      : serverMessage(value,target);
  }

  // Capture the built-in markup before team data is rendered. No content
  // from fields, profiles, posts, reports or database records is traversed.
  const bindings = [];
  const excluded = 'script,style,svg,textarea,[contenteditable],#tacticPreset,#apercuCorps';
  function collectText(parent) {
    const walker = document.createTreeWalker(parent, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const el = node.parentElement;
      if (!el || el.closest(excluded) || translate(node.data, 'en') === node.data && translate(node.data, 'ar') === node.data) continue;
      const option = el.closest('option');
      if (option && !option.hasAttribute('value')) option.value = option.value;
      bindings.push({node, original: node.data, rendered: node.data});
    }
  }
  for (const root of document.querySelectorAll('.app,#auth,#apercu')) collectText(root);
  for (const el of document.querySelectorAll('.app *,#auth *,#apercu *')) {
    if (el.closest(excluded)) continue;
    for (const attr of ['placeholder', 'aria-label', 'title']) {
      const original = el.getAttribute(attr);
      if (original && (translate(original, 'en') !== original || translate(original, 'ar') !== original)) {
        bindings.push({el, attr, original, rendered: original});
      }
    }
  }

  const selectors = [];
  const uiStyle = document.createElement('style');
  uiStyle.textContent = `
.cp-language {display:flex;align-items:center;gap:6px;white-space:nowrap;font-size:13px;color:var(--muted)}
.cp-language select {max-width:100%;min-height:36px;font-size:16px;direction:ltr}
.auth-card .cp-language {justify-content:flex-end;margin-block-end:10px}
html[dir="rtl"] :is(.nav-item,.data-table th,.mini-list,.lm-notice) {text-align:start}
html[dir="rtl"] :is(#courtFull,#tactic3DCanvas,#paCourtWrap,.court-full,#apercuCorps,.record,input[type=email],input[type=url],input[type=number],input[type=time]) {direction:ltr}
html[dir="rtl"] .kpi {border-left:1px solid var(--line);border-right:3px solid var(--orange)}
html[dir="rtl"] .kpi.warn {border-right-color:var(--red)}
`;
  document.head.append(uiStyle);

  // These nodes are display-only, receive fixed UI messages, and are never
  // used as stored values. Track app replacements without rebuilding a view.
  const live = new Map();
  const liveIds = [
    'viewTitle', 'authTitre', 'authMessage', 'authSwitch', 'authEtat', 'ntInstallInfo',
    'ntAuthInstallInfo', 'ntStatus', 'ntPushStatus', 'ntPushReceipt', 'btnAddJoueur',
    'lastSaved', 'cloudEtat', 'syncEtat', 'btn3DExpand', 'calSyncEtat',
    'paPdfMessage', 'vaPdfMessage', 'ldPdfMessage', 'rtPdfMessage', 'ecPdfMessage',
    'pmFileMsg', 'spFileMsg', 'cpFileMsg', 'sfFileMsg', 'cmFileMsg', 'bkExportStatus',
    'rtSaveState', 'ldSaveState', 'briefSaveState', 'scoutSaveState', 'vaSaveState',
    'ntDeviceStatus', 'bkStatus', 'bkAutoStatus', 'bkPasswordHint', 'bkSaveHelp',
    'bkExportScope', 'vaPdfHelp',
  ];
  function refreshLive(el, state) {
    const current = el.textContent;
    if (current !== state.rendered) state.original = current;
    state.rendered = message(state.original);
    if (current !== state.rendered) el.textContent = state.rendered;
  }
  const observer = new MutationObserver(records => {
    for (const el of new Set(records.map(record => record.target.nodeType === 3 ? record.target.parentElement : record.target))) {
      if (live.has(el)) refreshLive(el, live.get(el));
    }
  });
  for (const id of liveIds) {
    const el = document.getElementById(id);
    if (el) {
      live.set(el, {original: el.textContent, rendered: el.textContent});
      observer.observe(el, {childList: true, characterData: true, subtree: true});
    }
  }

  // The selected tables have fixed headings and empty-state notices. Localise
  // those display nodes after each render, leaving every body cell value intact.
  const tables = ['tableEffectif','tablePresenceHist','tableMatchs','tableStats','tableTeamStats','tableCalendrier','tableClassement']
    .map(id => document.getElementById(id)).filter(Boolean);
  const tableLabels = new WeakMap();
  function refreshTable(table) {
    const labels = 'thead th:not(:has(*)), .empty:not(:has(*))';
    for (const el of table.querySelectorAll(labels)) {
      let state = tableLabels.get(el);
      if (!state) tableLabels.set(el, state = {original: el.textContent, rendered: el.textContent});
      refreshLive(el, state);
    }
  }
  for (const table of tables) {
    const tableObserver = new MutationObserver(() => refreshTable(table));
    tableObserver.observe(table, {childList:true, subtree:true});
  }

  function mountSelector(host) {
    if (!host) return;
    const label = document.createElement('label');
    label.className = 'cp-language';
    const caption = document.createElement('span');
    const select = document.createElement('select');
    for (const [code, name] of [['fr', 'Français'], ['ar', 'العربية'], ['en', 'English']]) {
      const option = new Option(name, code);
      option.lang = code;
      select.append(option);
    }
    label.append(caption, select);
    host.prepend(label);
    selectors.push({caption, select});
    select.addEventListener('change', () => setLanguage(select.value));
  }
  mountSelector(document.querySelector('.topbar'));
  mountSelector(document.querySelector('.auth-card'));

  function setLanguage(next) {
    if (!languages.has(next)) return;
    language = next;
    try { localStorage.setItem(key, language); } catch (_) {}
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    for (const binding of bindings) {
      const {node, el, attr, original, rendered} = binding;
      if (node && !node.isConnected || el && !el.isConnected) continue;
      const current = node ? node.data : el.getAttribute(attr);
      if (current !== rendered) continue; // Never overwrite a module update.
      binding.rendered = translate(original);
      if (current === binding.rendered) continue;
      if (node) node.data = binding.rendered;
      else el.setAttribute(attr, binding.rendered);
    }
    for (const [el, state] of live) refreshLive(el, state);
    for (const table of tables) refreshTable(table);
    const captionText = {fr:'Langue', en:'Language', ar:'اللغة'}[language];
    for (const {caption, select} of selectors) {
      caption.textContent = captionText;
      select.value = language;
    }
    document.dispatchEvent(new CustomEvent('coachpro:language', {detail: language}));
  }

  window.CoachProLocale = Object.freeze({get language() { return language; }, translate, format, reportLabel, reportDate, message, setLanguage});
  setLanguage(language);
})();

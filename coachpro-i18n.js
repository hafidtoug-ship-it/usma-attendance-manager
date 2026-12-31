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
    const [, prefix = '', label = core, suffix = ''] = core.match(/^([^\p{L}\p{N}]*?)([\p{L}\p{N}].*?)( [▶›])?$/u) || [];
    const result = catalog.get(core)?.[target] || catalog.get(label.replaceAll("'", '’'))?.[target] || catalog.get(label)?.[target];
    if (!result) return value;
    return (value.match(/^\s*/)?.[0] || '') + prefix + result + suffix + (value.match(/\s*$/)?.[0] || '');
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
    'lastSaved', 'cloudEtat', 'syncEtat', 'btn3DExpand',
  ];
  function refreshLive(el, state) {
    const current = el.textContent;
    if (current !== state.rendered) state.original = current;
    state.rendered = translate(state.original);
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

  window.CoachProLocale = Object.freeze({get language() { return language; }, translate, setLanguage});
  setLanguage(language);
})();

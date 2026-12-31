/* CoachPro — Centre d'aide multilingue, filtré selon le rôle connecté.
   Ce module ne lit ni n'écrit aucune donnée sportive ou Supabase. */
(function () {
  'use strict';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let langue = window.CoachProLocale?.language || 'fr';

  const guides = {
    fr: {
      title: 'Centre d’aide CoachPro',
      subtitle: 'Le guide pratique pour utiliser votre espace, saisir les informations et suivre votre saison.',
      search: 'Rechercher dans le guide…',
      print: 'Imprimer / Enregistrer en PDF',
      intro: 'Choisissez une rubrique ou recherchez un mot-clé. Les rubriques affichées correspondent aux accès de votre compte.',
      roles: {player:'Espace joueur / joueuse', manager:'Responsable d’équipe', coach:'Entraîneur / entraîneur adjoint', admin:'Administrateur'},
      chapters: [
        {id:'connexion',icon:'🔐',title:'1. Connexion et compte',roles:['all'],items:[
          ['Se connecter','Ouvrez CoachPro, saisissez votre adresse e-mail et votre mot de passe, puis sélectionnez « Se connecter ». Vous pouvez utiliser « Continuer avec Google » avec le compte Google déjà associé. Termine le parcours dans la même application ou le même navigateur ; si le retour est expiré, recommence sans créer de nouveau compte.'],
          ['Première connexion','Un compte utilisateur doit être créé puis associé par un administrateur à un rôle, un club, une équipe et, si nécessaire, une fiche joueur. Créer un compte ne crée pas automatiquement une fiche sportive.'],
          ['Gérer plusieurs appareils','Dans Gérer le compte, utilisez Retour à l’application pour fermer la fenêtre. Se déconnecter ici ferme uniquement la session en cours. Se déconnecter partout demande confirmation et ferme toutes les sessions du compte. Après une déconnexion, reconnectez-vous puis vérifiez les notifications sur chaque appareil concerné.'],
          ['Mot de passe oublié','Si vous utilisez Google, récupérez votre accès auprès de Google. Pour un compte e-mail, contactez l’administrateur si aucune option de récupération n’est affichée. Ne communiquez jamais votre mot de passe.'],
          ['Compte en attente','Si votre compte affiche « en attente de validation », contactez l’administrateur afin qu’il attribue votre rôle et vos accès.']
        ]},
        {id:'dashboard',icon:'📊',title:'2. Tableau de bord',roles:['coach','admin'],items:[
          ['Vue générale','Le tableau de bord regroupe les indicateurs disponibles pour votre club et votre équipe : effectif, présences, activités, matchs et alertes. Les chiffres dépendent des informations effectivement enregistrées.'],
          ['Actualiser les informations','Après une saisie, vérifiez que l’enregistrement est confirmé. Si une donnée n’apparaît pas, revenez dans la rubrique concernée et vérifiez l’historique avant de refaire la saisie.']
        ]},
        {id:'effectif',icon:'👥',title:'3. Effectif et fiches individuelles',roles:['coach','manager','admin'],items:[
          ['Ajouter un joueur','Ouvrez « Effectif », choisissez l’action d’ajout puis renseignez les champs demandés. Enregistrez la fiche avant de quitter la page.'],
          ['Compléter une fiche','Renseignez les coordonnées et informations sportives disponibles : numéro, poste, taille, date de naissance et photo. Vérifiez l’identité et l’équipe avant validation.'],
          ['Modifier une fiche','Recherchez le joueur, ouvrez sa fiche, modifiez les champs autorisés puis enregistrez. Ne créez pas une deuxième fiche pour corriger une information existante.'],
          ['Photo','Utilisez le champ de photo de la fiche. Vérifiez l’aperçu et privilégiez une image nette, cadrée et lisible.']
        ]},
        {id:'presences',icon:'✅',title:'4. Séances et pointage des présences',roles:['coach','manager','admin'],items:[
          ['Créer une séance','Dans Présences, choisissez la date puis la séance dans la liste (heure et thème). Nouvelle séance prépare un brouillon séparé : les autres feuilles de la journée restent intactes. Renseignez l’heure et le thème, puis enregistrez.'],
          ['Faire le pointage','Ouvrez la feuille de la séance et sélectionnez pour chaque joueur le statut correspondant : présent, retard, blessé, excusé, injustifié ou autre statut proposé dans l’application.'],
          ['Justificatif et commentaire','Ajoutez une observation et le justificatif lorsqu’un champ est disponible. Vérifiez le statut de chaque joueur avant d’enregistrer la feuille. « Absence examinée » reste distincte de « Absence excusée » et « Absence injustifiée » après synchronisation.'],
          ['Vérifier après enregistrement','Attendez le message de confirmation, puis actualisez ou rouvrez la séance. Le nombre de présences doit rester cohérent avec la feuille enregistrée. En cas d’écart, ne ressaisissez pas immédiatement : vérifiez d’abord l’historique.'],
          ['Taux de présence','Seuls les pointages renseignés entrent dans le taux : (présences + retards) ÷ pointages renseignés × 100. Une joueuse sans pointage n’est pas déclarée absente. Le bouton Ouvrir de l’historique permet de revoir la séance sans la supprimer. En cas de conflit d’heure et de thème, ouvrez la feuille existante.']
        ]},
        {id:'planning',icon:'📅',title:'5. Planning et calendrier',roles:['coach','manager','admin'],items:[
          ['Consulter le programme','Ouvrez « Planning » ou « Calendrier » pour consulter les entraînements, rencontres et événements visibles dans votre espace.'],
          ['Ajouter ou modifier','Renseignez le type d’événement, la date, l’heure, le lieu et les informations utiles. Enregistrez puis vérifiez que l’événement apparaît à la bonne date.'],
          ['Classement','Le classement dépend des rencontres et résultats saisis. Contrôlez les scores, les équipes et le barème de points configuré avant de diffuser le classement.']
        ]},
        {id:'matchs',icon:'🏀',title:'6. Matchs et feuille de marque',roles:['coach','manager','admin'],items:[
          ['Créer une rencontre','Ouvrez « Matchs & Marque », ajoutez la rencontre et renseignez l’adversaire, la compétition, la date, l’heure et le lieu.'],
          ['Saisir le résultat','Après le match, saisissez les points de chaque équipe et vérifiez le score final avant de valider.'],
          ['Feuille de match','Complétez les joueuses/joueurs convoqués et les informations de match proposées par la feuille. Vérifiez les noms, les numéros de maillot et de licence avant impression.']
        ]},
        {id:'stats',icon:'📈',title:'7. Statistiques et calculs',roles:['coach','manager','admin'],items:[
          ['Statistiques individuelles','Ouvrez « Statistiques » et sélectionnez le match ou le joueur. Saisissez les valeurs réellement observées : points, tirs, rebonds, passes, interceptions, contres, pertes de balle, fautes et temps de jeu selon les champs disponibles.'],
          ['Pourcentage de réussite','Pourcentage = (tirs réussis ÷ tirs tentés) × 100. Exemple : 6 tirs réussis sur 10 tentés donnent 60 %. Si le nombre de tirs tentés est zéro, le pourcentage n’est pas calculable.'],
          ['Lancers francs et tirs à trois points','Appliquez la même formule séparément à chaque catégorie : réussites ÷ tentatives × 100. Vérifiez que les tentatives sont bien renseignées.'],
          ['Vérifier les données','Les scores officiels et les points des fiches individuelles sont distincts. Vérifiez les écarts avant toute correction. Sélectionnez MJ (joué) ou NPJ (non joué) dans la feuille de marque, puis enregistrez. Les deux statuts restent enregistrés après reconnexion, y compris MJ à zéro point. « Non renseigné » signifie qu’aucune participation n’est confirmée. Sélectionner NPJ sur une fiche contenant des statistiques est interdit. Une conversion de points directs en tirs détaillés exige une confirmation. Les réussites ne doivent pas dépasser les tentatives.']
        ]},
        {id:'pct',icon:'🎯',title:'8. Calculateur de pourcentage',roles:['coach','admin'],items:[
          ['Utilisation','Ouvrez « Calculateur % », saisissez les tirs réussis et les tirs tentés dans la zone correspondante. Le résultat est calculé automatiquement.'],
          ['Contrôle','Les réussites ne doivent pas dépasser les tentatives. Faites le calcul séparément pour les zones ou types de tirs afin de comparer les résultats.']
        ]},
        {id:'tactique',icon:'🗺️',title:'9. Tableau tactique',roles:['coach','admin'],items:[
          ['Préparer un système','Ouvrez « Tableau tactique », choisissez le terrain et placez les joueurs, défenseurs et ballons depuis la palette.'],
          ['Déplacements','Déplacez les éléments sur le terrain et utilisez les outils disponibles pour représenter les courses, passes, écrans, aides et rotations.'],
          ['Enregistrer et expliquer','Donnez un nom explicite au système, sauvegardez-le si la commande est proposée et présentez les consignes à l’équipe.']
        ]},
        {id:'seances',icon:'📋',title:'10. Bibliothèque de séances et scouting',roles:['coach','admin'],items:[
          ['Bibliothèque','Ouvrez « Bibliothèque de séances » pour consulter les exercices disponibles et construire le contenu de l’entraînement.'],
          ['Notes et scouting','Utilisez « Notes & Scouting » pour consigner les observations techniques, tactiques ou relatives à l’adversaire. Évitez d’y enregistrer des informations médicales confidentielles.']
        ]},
        {id:'player-space',icon:'🙋',title:'11. Espace personnel du joueur / de la joueuse',roles:['player'],items:[
          ['Ma fiche','Ouvrez « Ma fiche » pour consulter les informations personnelles et sportives associées à votre compte. Si une information est incorrecte, demandez sa correction à votre entraîneur ou à l’administrateur.'],
          ['Mes présences et absences','Consultez les présences et absences affichées dans votre espace. Si une absence est incorrecte, transmettez le justificatif au responsable selon la procédure du club.'],
          ['Mes statistiques et résultats','Consultez les statistiques individuelles et les résultats de votre équipe lorsqu’ils sont publiés. Les statistiques dépendent des données saisies et validées par le staff.'],
          ['Mes informations personnelles','Gardez vos coordonnées à jour et ne partagez pas les captures contenant des informations privées.']
        ]},
        {id:'objectifs',icon:'🎯',title:'12. Objectifs et progression',roles:['player','coach','admin'],items:[
          ['Pour le joueur','Consultez « Ma fiche » et les objectifs visibles. Vous pouvez proposer un objectif si cette fonction est activée. Décrivez clairement le résultat visé et la manière de le mesurer.'],
          ['Pour l’entraîneur','Dans Objectifs, choisissez une joueuse, un titre et une catégorie, puis une valeur de départ, cible et unité. Publier à la joueuse rend l’objectif visible dans sa fiche. Le suivi privé précédent reste distinct et intact. Validez les propositions, demandez une correction ou refusez-les ; ajoutez les observations datées.'],
          ['Progression et correction','Dans Ma fiche, transmettez votre progression sur un objectif actif validé. Si le coach demande une modification, corrigez et renvoyez votre proposition ; le coach doit à nouveau la valider.'],
          ['Justificatifs','Dans Ma fiche, choisissez une absence passée injustifiée ou examinée, ou une séance future non pointée ; ajoutez un PDF ou une photo. Une demande déjà acceptée ou en attente ne peut pas être renvoyée. Le coach traite les demandes dans Présences.'],
          ['Mesurer un objectif','Utilisez une valeur de départ, une cible et des mises à jour datées. La progression dépend des valeurs renseignées et du sens de l’objectif.']
        ]},
        {id:'medical',icon:'🩺',title:'13. Suivi médical',roles:['coach','admin','player'],items:[
          ['Consulter','Ouvrez le suivi médical uniquement si votre compte dispose de l’autorisation nécessaire. Un joueur ne doit consulter que ses propres informations.'],
          ['Ajouter ou mettre à jour','Les personnes autorisées renseignent les informations utiles et vérifient la date, les observations et les recommandations. Ne remplacez jamais l’avis d’un professionnel de santé par une note de suivi sportif.'],
          ['Confidentialité','Les informations médicales sont sensibles. Ne les exportez ni ne les partagez avec des personnes non autorisées.']
        ]},
        {id:'rapports',icon:'📄',title:'14. Rapports et PDF',roles:['coach','manager','admin'],items:[
          ['Générer un rapport','Ouvrez « Rapports PDF », sélectionnez le rapport et la période ou le joueur, puis vérifiez les informations affichées.'],
          ['Match et série de rapports','Choisissez une rencontre dans la liste. Pour une série, utilisez Précédent et Suivant dans l’aperçu et enregistrez chaque rapport séparément. Un tiret indique une donnée non renseignée ; une absence de pointage ne compte pas comme absence.'],
          ['Enregistrer en PDF','Choisissez « Imprimer / Enregistrer en PDF », puis sélectionnez « Enregistrer au format PDF » dans la fenêtre d’impression.'],
          ['Avant diffusion','Vérifiez les noms, dates, résultats et totaux. Ne diffusez pas de données personnelles ou médicales à des destinataires non autorisés.']
        ]},
        {id:'admin',icon:'🔑',title:'15. Comptes, clubs et accès',roles:['admin'],items:[
          ['Créer et associer un compte','Créez ou retrouvez le compte utilisateur, attribuez le rôle adéquat puis associez-le au club, à l’équipe et à la fiche joueur si nécessaire.'],
          ['Rôles et autorisations','Attribuez uniquement les droits nécessaires. Vérifiez les accès après chaque changement de rôle avec un compte de test adapté.'],
          ['Données','Les outils d’administration des données sont réservés aux personnes autorisées. Ne supprimez et ne réinitialisez aucune donnée pour résoudre un simple problème d’affichage.']
        ]},
        {id:'securite',icon:'🛡️',title:'16. Sécurité et dépannage',roles:['all'],items:[
          ['Je ne vois pas mon équipe','Vérifiez que votre compte est associé au bon club, à la bonne équipe et à la saison. Demandez à l’administrateur de contrôler votre rôle.'],
          ['Une donnée n’apparaît pas','Rouvrez la rubrique et consultez l’historique. Vérifiez la connexion internet et attendez la synchronisation avant toute nouvelle saisie.'],
          ['Une action est bloquée','Votre rôle peut ne pas autoriser cette action. Contactez l’administrateur au lieu d’utiliser le compte d’un autre utilisateur.'],
          ['Contacter l’assistance','Indiquez la rubrique, l’action effectuée, la date et le message d’erreur. Joignez une capture d’écran en masquant les informations personnelles et médicales.']
        ]}
      ]
    },
    ar: {
      title: 'مركز المساعدة – CoachPro',
      subtitle: 'دليل عملي لاستعمال حسابك، إدخال المعلومات ومتابعة الموسم الرياضي.',
      search: 'ابحث في الدليل…',
      print: 'طباعة / حفظ بصيغة PDF',
      intro: 'اختر القسم أو ابحث عن كلمة. تظهر لك الأقسام التي يسمح بها دور حسابك.',
      roles: {player:'فضاء اللاعب / اللاعبة',manager:'مسؤول الفريق',coach:'المدرب / المدرب المساعد',admin:'المسؤول الإداري'},
      chapters: [
        {id:'connexion',icon:'🔐',title:'1. تسجيل الدخول والحساب',roles:['all'],items:[
          ['تسجيل الدخول','افتح CoachPro، أدخل بريدك الإلكتروني وكلمة المرور، ثم اضغط على «تسجيل الدخول». يمكنك استعمال «المتابعة عبر Google» إذا كانت مفعّلة لحسابك.'],
          ['أول دخول','يجب إنشاء حساب المستخدم ثم ربطه من طرف المسؤول بالدور والنادي والفريق، وبالبطاقة الرياضية عند الحاجة. إنشاء الحساب لا ينشئ تلقائياً بطاقة رياضية.'],
          ['إدارة الأجهزة','في إدارة الحساب اضغط على العودة إلى التطبيق لإغلاق النافذة. تسجيل الخروج هنا ينهي الجلسة الحالية فقط. تسجيل الخروج من كل الأجهزة يتطلب تأكيداً وينهي جميع جلسات الحساب. سجّل الدخول مجدداً وتحقق من تفعيل الإشعارات على كل جهاز معني.'],
          ['نسيت كلمة المرور','إذا كنت تستخدم Google فاسترجع حسابك من Google. للحساب بالبريد الإلكتروني تواصل مع المسؤول عند عدم ظهور خيار الاسترجاع. لا تشارك كلمة المرور مع أي شخص.'],
          ['الحساب قيد الانتظار','إذا ظهرت رسالة «في انتظار المصادقة»، اتصل بالمسؤول حتى يحدد دورك وصلاحياتك.']
        ]},
        {id:'dashboard',icon:'📊',title:'2. لوحة القيادة',roles:['coach','admin'],items:[
          ['نظرة عامة','تجمع لوحة القيادة المؤشرات المتاحة للنادي والفريق مثل عدد اللاعبين والحضور والأنشطة والمباريات والتنبيهات. تعتمد الأرقام على البيانات المسجلة فعلياً.'],
          ['تحديث المعلومات','بعد إدخال أي معلومة، تأكد من ظهور رسالة نجاح الحفظ. إذا لم تظهر المعلومة، افتح القسم المعني وتحقق من السجل قبل إعادة الإدخال.']
        ]},
        {id:'effectif',icon:'👥',title:'3. الفريق والبطاقات الفردية',roles:['coach','manager','admin'],items:[
          ['إضافة لاعب','افتح «الفريق / Effectif»، اختر إضافة لاعب وأدخل المعلومات المطلوبة، ثم احفظ البطاقة قبل مغادرة الصفحة.'],
          ['استكمال البطاقة','أدخل المعلومات الشخصية والرياضية المتوفرة مثل الرقم، المركز، الطول، تاريخ الميلاد والصورة. تحقق من هوية اللاعب والفريق قبل الحفظ.'],
          ['تعديل بطاقة','ابحث عن اللاعب، افتح بطاقته، عدّل المعلومات المسموح بها ثم احفظ. لا تنشئ بطاقة ثانية لتصحيح معلومة موجودة.'],
          ['الصورة','استعمل خانة الصورة في البطاقة. تحقق من المعاينة واختر صورة واضحة ومناسبة.']
        ]},
        {id:'presences',icon:'✅',title:'4. الحصص وتسجيل الحضور',roles:['coach','manager','admin'],items:[
          ['إنشاء حصة','في الحضور اختر التاريخ ثم الحصة من القائمة حسب الساعة والموضوع. زر حصة جديدة ينشئ مسودة منفصلة ويحافظ على باقي حصص اليوم. حدد الساعة والموضوع ثم احفظ.'],
          ['تسجيل الحضور','افتح قائمة الحصة وحدد حالة كل لاعب: حاضر، متأخر، مصاب، غائب بعذر، غائب دون عذر أو أي حالة أخرى متاحة في التطبيق.'],
          ['التبرير والملاحظة','أضف ملاحظة أو وثيقة تبرير عندما تكون الخانة متاحة. راجع حالات جميع اللاعبين قبل حفظ القائمة. حالة الغياب قيد الدراسة تبقى منفصلة عن الغياب بعذر أو دون عذر بعد المزامنة.'],
          ['التحقق بعد الحفظ','انتظر رسالة تأكيد الحفظ ثم أعد فتح الحصة. يجب أن يبقى عدد الحاضرين مطابقاً للقائمة المحفوظة. عند وجود اختلاف، تحقق من السجل قبل إعادة التسجيل.'],
          ['نسبة الحضور','تحتسب النسبة من الحالات المسجلة فقط: (الحضور والتأخر ÷ مجموع الحالات المسجلة) × 100. اللاعب دون تسجيل لا يعتبر غائباً. زر فتح السجل يتيح مراجعة الحصة دون حذفها. عند تعارض الساعة والموضوع، افتح الحصة الموجودة.']
        ]},
        {id:'planning',icon:'📅',title:'5. البرنامج والرزنامة',roles:['coach','manager','admin'],items:[
          ['عرض البرنامج','افتح «البرنامج» أو «الرزنامة» لمشاهدة التدريبات والمباريات والأحداث المتاحة في حسابك.'],
          ['إضافة أو تعديل حدث','حدد نوع الحدث والتاريخ والوقت والمكان والمعلومات اللازمة. احفظ ثم تحقق من ظهوره في اليوم الصحيح.'],
          ['الترتيب','يعتمد الترتيب على المباريات والنتائج المسجلة. تحقق من النقاط والفرق وسلم التنقيط المعتمد قبل نشر الترتيب.']
        ]},
        {id:'matchs',icon:'🏀',title:'6. المباريات وورقة التسجيل',roles:['coach','manager','admin'],items:[
          ['إضافة مباراة','افتح «المباريات والتسجيل»، أضف مباراة وأدخل المنافس والمنافسة والتاريخ والوقت والمكان.'],
          ['إدخال النتيجة','بعد المباراة، أدخل نقاط الفريقين وتحقق من النتيجة النهائية قبل التأكيد.'],
          ['ورقة المباراة','أكمل قائمة اللاعبين المستدعين ومعلومات المباراة المتاحة. تحقق من الأسماء وأرقام القمصان والرخص قبل الطباعة.']
        ]},
        {id:'stats',icon:'📈',title:'7. الإحصائيات والحسابات',roles:['coach','manager','admin'],items:[
          ['الإحصائيات الفردية','افتح «الإحصائيات» واختر المباراة أو اللاعب. أدخل القيم الصحيحة مثل النقاط والتسديدات والمتابعات والتمريرات والافتكاكات والصدات والكرات الضائعة والأخطاء ووقت اللعب حسب الخانات المتاحة.'],
          ['نسبة نجاح التسديد','النسبة = (عدد التسديدات الناجحة ÷ عدد التسديدات المحاولة) × 100. مثال: 6 تسديدات ناجحة من أصل 10 تعطي 60%. إذا كان عدد المحاولات صفراً فلا يمكن حساب النسبة.'],
          ['الرميات الحرة والثلاثيات','استعمل نفس الصيغة لكل نوع على حدة: الناجحة ÷ المحاولات × 100. تحقق من إدخال عدد المحاولات.'],
          ['مراجعة البيانات','النتائج الرسمية ومجموع النقاط الفردية منفصلان. تحقق من أي فرق قبل التصحيح. اختر MJ (شارك) أو NPJ (لم يشارك) في ورقة الإحصائيات ثم احفظ. تبقى الحالة محفوظة بعد إعادة الاتصال حتى لو سجل اللاعب صفر نقطة. غياب البيانات لا يعني عدم المشاركة. لا يمكن اختيار NPJ إذا كانت البطاقة تحتوي على إحصائيات. تحويل النقاط المباشرة إلى تسديدات مفصلة يتطلب التأكيد. لا يجوز أن يتجاوز الناجح عدد المحاولات.']
        ]},
        {id:'pct',icon:'🎯',title:'8. حاسبة النسب المئوية',roles:['coach','admin'],items:[
          ['طريقة الاستعمال','افتح «حاسبة %»، أدخل عدد التسديدات الناجحة وعدد المحاولات في الخانة المناسبة. يتم حساب النتيجة تلقائياً.'],
          ['التحقق','يجب ألا يتجاوز عدد التسديدات الناجحة عدد المحاولات. احسب كل منطقة أو نوع تسديد على حدة للمقارنة.']
        ]},
        {id:'tactique',icon:'🗺️',title:'9. اللوحة التكتيكية',roles:['coach','admin'],items:[
          ['تحضير خطة','افتح «اللوحة التكتيكية»، اختر الملعب وضع اللاعبين والمدافعين والكرة باستعمال الأدوات المتاحة.'],
          ['التحركات','حرّك العناصر على الملعب واستعمل الأدوات المتاحة لتمثيل التحركات والتمريرات والحواجز والمساعدات والتغطيات الدفاعية.'],
          ['الحفظ والشرح','أعط اسماً واضحاً للخطة، احفظها إذا كان خيار الحفظ متاحاً، ثم اشرح التعليمات للاعبين.']
        ]},
        {id:'seances',icon:'📋',title:'10. مكتبة الحصص والملاحظات',roles:['coach','admin'],items:[
          ['مكتبة الحصص','افتح «مكتبة الحصص» لمشاهدة التمارين المتاحة وتحضير محتوى التدريب.'],
          ['الملاحظات والتحليل','استعمل «الملاحظات والتحليل» لتسجيل الملاحظات الفنية والتكتيكية ومعلومات المنافس. لا تسجل فيها معلومات طبية سرية.']
        ]},
        {id:'player-space',icon:'🙋',title:'11. الفضاء الشخصي للاعب / اللاعبة',roles:['player'],items:[
          ['بطاقتي','افتح «بطاقتي» للاطلاع على المعلومات الشخصية والرياضية المرتبطة بحسابك. إذا وجدت معلومة خاطئة، اطلب تصحيحها من المدرب أو المسؤول.'],
          ['الحضور والغياب','راجع الحضور والغياب الظاهرين في فضائك. إذا كان الغياب مسجلاً بطريقة غير صحيحة، أرسل التبرير إلى المسؤول وفق إجراءات النادي.'],
          ['إحصائياتي ونتائج الفريق','اطلع على الإحصائيات الفردية ونتائج فريقك عند نشرها. تعتمد الإحصائيات على البيانات التي أدخلها الطاقم وصادق عليها.'],
          ['معلوماتي الشخصية','حافظ على تحديث معلومات الاتصال ولا تشارك صوراً تحتوي على معلومات خاصة.']
        ]},
        {id:'objectifs',icon:'🎯',title:'12. الأهداف والتطور',roles:['player','coach','admin'],items:[
          ['بالنسبة للاعب','راجع «بطاقتي» والأهداف الظاهرة. يمكنك اقتراح هدف إذا كانت هذه الوظيفة مفعلة. اشرح النتيجة المطلوبة وكيفية قياسها.'],
          ['بالنسبة للمدرب','اختر اللاعبة والعنوان والفئة وقيمة البداية والهدف والوحدة، ثم انشر الهدف ليظهر في بطاقتها. يبقى السجل الخاص السابق منفصلاً ومحفوظاً. اقبل الاقتراح أو اطلب تعديله أو ارفضه وأضف ملاحظات مؤرخة.'],
          ['التقدم والتصحيح','أرسل تقدمك من بطاقتك ضمن هدف نشط ومقبول. إذا طلب المدرب تعديلاً فصحح الاقتراح وأعد إرساله للموافقة من جديد.'],
          ['مبررات الغياب','اختر غياباً سابقاً غير مبرر أو قيد الدراسة أو حصة مستقبلية غير مسجلة وأرفق صورة أو ملف PDF. لا تعِد إرسال طلب قيد الدراسة أو مقبول. يعالج المدرب الطلبات في قسم الحضور.'],
          ['قياس الهدف','استعمل قيمة البداية والهدف والتحديثات المؤرخة. يعتمد التقدم على القيم المدخلة واتجاه الهدف.']
        ]},
        {id:'medical',icon:'🩺',title:'13. المتابعة الطبية',roles:['coach','admin','player'],items:[
          ['الاطلاع','افتح المتابعة الطبية فقط إذا كان حسابك يملك الصلاحية اللازمة. لا يجوز للاعب الاطلاع إلا على معلوماته الطبية الخاصة.'],
          ['الإضافة أو التحديث','يقوم الأشخاص المخولون بإدخال المعلومات الضرورية والتحقق من التاريخ والملاحظات والتوصيات. لا تعوض الملاحظة الرياضية رأي الطبيب أو المختص الصحي.'],
          ['السرية','المعلومات الطبية حساسة. لا تصدرها ولا تشاركها مع أشخاص غير مخولين.']
        ]},
        {id:'rapports',icon:'📄',title:'14. التقارير وملفات PDF',roles:['coach','manager','admin'],items:[
          ['إنشاء تقرير','افتح «تقارير PDF»، اختر التقرير والفترة أو اللاعب، ثم راجع المعلومات المعروضة.'],
          ['المباراة وسلسلة التقارير','اختر مباراة من القائمة. في سلسلة التقارير استعمل السابق والتالي في المعاينة واحفظ كل تقرير على حدة. تشير الشرطة إلى بيان غير مسجل؛ عدم تسجيل الحضور لا يعني الغياب.'],
          ['الحفظ بصيغة PDF','اختر «طباعة / حفظ بصيغة PDF»، ثم اختر «حفظ بصيغة PDF» في نافذة الطباعة.'],
          ['قبل الإرسال','تحقق من الأسماء والتواريخ والنتائج والمجاميع. لا ترسل معلومات شخصية أو طبية إلى أشخاص غير مخولين.']
        ]},
        {id:'admin',icon:'🔑',title:'15. الحسابات والأندية والصلاحيات',roles:['admin'],items:[
          ['إنشاء وربط حساب','أنشئ حساب المستخدم أو ابحث عنه، حدد الدور المناسب ثم اربطه بالنادي والفريق وببطاقة اللاعب عند الحاجة.'],
          ['الأدوار والصلاحيات','امنح فقط الصلاحيات الضرورية. تحقق من الوصول بعد كل تغيير باستعمال حساب اختبار مناسب.'],
          ['البيانات','أدوات إدارة البيانات مخصصة للأشخاص المخولين. لا تحذف ولا تعِد تهيئة البيانات لحل مشكلة عرض بسيطة.']
        ]},
        {id:'securite',icon:'🛡️',title:'16. الأمان وحل المشاكل',roles:['all'],items:[
          ['لا أرى فريقي','تحقق من ربط حسابك بالنادي والفريق والموسم الصحيح. اطلب من المسؤول مراجعة دورك.'],
          ['المعلومة لا تظهر','افتح القسم مجدداً وراجع السجل. تحقق من اتصال الإنترنت وانتظر المزامنة قبل إعادة الإدخال.'],
          ['لا أستطيع تنفيذ إجراء','قد لا يسمح دورك بهذا الإجراء. اتصل بالمسؤول ولا تستعمل حساب شخص آخر.'],
          ['الاتصال بالدعم','اذكر القسم والإجراء والتاريخ ورسالة الخطأ. أرفق صورة للشاشة مع إخفاء المعلومات الشخصية والطبية.']
        ]}
      ]
    }
  };

  // Contenu synchronisé avec les modules réellement présents et les procédures du projet.
  const staff = ['coach','manager','admin'];
  const coaches = ['coach','admin'];
  const add = (id, icon, roles, frTitle, arTitle, pairs) => {
    for (const lang of ['fr','ar']) {
      const list = guides[lang].chapters;
      const found = list.find(ch => ch.id === id);
      const items = pairs.map(pair => lang === 'fr' ? pair.slice(0,2) : pair.slice(2,4));
      if (found) {
        found.roles = roles;
        found.items.push(...items);
      } else {
        // Insérer avant le dépannage, qui reste le dernier chapitre.
        list.splice(list.findIndex(ch => ch.id === 'securite'),0,{id,icon,roles,title:lang==='fr'?frTitle:arTitle,items});
      }
    }
  };
  add('dashboard','📊',staff,'','',[
    ['Périmètre actif','Avant chaque saisie, vérifiez le nom du club, l’équipe et la saison en haut de l’écran. Les raccourcis Pilotage ouvrent les modules associés ; les chiffres se mettent à jour à partir des données enregistrées.','النادي والفريق والموسم','تحقق من اسم النادي والفريق والموسم أعلى الشاشة قبل كل إدخال. تفتح اختصارات القيادة الأقسام المرتبطة وتُحدّث المؤشرات من البيانات المسجلة.']
  ]);
  add('effectif','👥',staff,'','',[
    ['Disponibilité et convocation','Vérifiez le poste, le numéro de licence et le statut sportif avant de sélectionner les joueurs pour une rencontre. Les convocations et les feuilles PDF ne remplacent pas le pointage réel.','الجاهزية والاستدعاء','راجع المركز ورقم الرخصة والحالة الرياضية قبل اختيار اللاعبين للمباراة. لا يعوض الاستدعاء أو ملف PDF تسجيل الحضور الفعلي.']
  ]);
  add('planning','📅',staff,'','',[
    ['Planification hebdomadaire','Choisissez la date de début de semaine, ajoutez les créneaux puis les objectifs, le lieu et la durée. Associez les exercices et systèmes enregistrés lorsqu’ils sont utiles ; vérifiez le planning et le pointage après la séance.','التخطيط الأسبوعي','اختر بداية الأسبوع وأضف المواعيد والأهداف والمكان والمدة. اربط التمارين والخطط المحفوظة عند الحاجة وراجع البرنامج والحضور بعد الحصة.'],
    ['Publication et doublons','Choisissez le premier jour, le nombre de semaines et les jours souhaités. Un même créneau date/heure/type ne peut pas être créé deux fois. Après une interruption, utilisez Vérifier / publier les créneaux récents. L’historique et les séances déjà publiées ne sont pas supprimés.','النشر ومنع التكرار','اختر أول يوم وعدد الأسابيع والأيام المطلوبة. لا يمكن إنشاء نفس الحصة في التاريخ والساعة والنوع مرتين. بعد الانقطاع استخدم التحقق ونشر المواعيد الحديثة. لا تحذف الحصص المنشورة أو السجل السابق.']
  ]);
  add('matchs','🏀',staff,'','',[
    ['Convocation et feuille PDF','Sélectionnez la rencontre et les joueurs disponibles (jusqu’à 12 si le format le prévoit), vérifiez licences, numéros et motifs des non-participations. Contrôlez la feuille avant de l’imprimer. Les joueurs non utilisés ne doivent pas recevoir un temps de jeu inventé.','الاستدعاء وورقة PDF','اختر المباراة واللاعبين المتاحين (حتى 12 إذا كان النظام يسمح بذلك)، وراجع الرخص والأرقام وأسباب عدم المشاركة. تحقق من الورقة قبل الطباعة ولا تخترع وقت لعب للاعب لم يشارك.']
  ]);
  add('tactique','🗺️',staff,'','',[
    ['Terrain 2D et 3D','Choisissez terrain complet ou demi-terrain. En mode Caméra, tournez, zoomez ou passez en vue du dessus ; utilisez Pièces pour placer les attaquants 1–5, défenseurs X1–X5, ballon, écran et plot. Les vues restent synchronisées.','الملعب ثنائي وثلاثي الأبعاد','اختر الملعب الكامل أو نصف الملعب. استعمل وضع الكاميرا للدوران والتكبير والمنظر العلوي ووضع القطع لوضع المهاجمين 1–5 والمدافعين X1–X5 والكرة والحاجز والقمع. يبقى العرضان متزامنين.'],
    ['Créer Système 1, Système 2, Pick & Roll','Partez d’un terrain vide ou d’un modèle (Horns, Pick & Roll, Repick, transition, Pack Line, zones). Placez les pièces puis ajoutez des étapes ; déplacez joueurs et ballon pour tracer les trajectoires. Nommez le système, enregistrez une copie, puis relisez-le.','إنشاء خطة 1 وخطة 2 والبيك أند رول','ابدأ بملعب فارغ أو نموذج Horns أو Pick & Roll أو Repick أو التحول أو Pack Line أو دفاع المنطقة. ضع القطع وأضف مراحل وحرّك اللاعبين والكرة لرسم المسارات. سمّ الخطة واحفظ نسخة ثم اعرضها.'],
    ['Flèches, écrans et consignes par étape','Dans les outils de tracé, ajoutez les flèches de déplacement ou de passe et les symboles d’écran selon votre système ; saisissez une consigne pour l’étape. Vérifiez chaque étape avant de sauvegarder : les dessins et notes restent liés à leur étape.','الأسهم والحواجز والتعليمات','في أدوات الرسم أضف أسهم التحرك أو التمرير ورموز الحاجز حسب الخطة واكتب تعليمات للمرحلة. راجع كل مرحلة قبل الحفظ؛ تبقى الرسوم والملاحظات مرتبطة بمرحلتها.'],
    ['Animation et export','Lancez la lecture, ajustez la vitesse, utilisez Annuler pour revenir au brouillon précédent. Exportez en PNG ou GIF sur l’appareil. Charger un ancien système permet de le retravailler sans écraser son original. Les lignes montrent les trajectoires entre étapes, pas une simulation physique du jeu.','الحركة والتصدير','شغّل العرض وعدّل السرعة واستعمل التراجع للعودة إلى المسودة السابقة. صدّر PNG أو GIF على الجهاز. تحميل خطة قديمة يسمح بتعديل نسخة دون الكتابة فوق الأصل. الخطوط تمثل المسارات بين المراحل وليست محاكاة فيزيائية.']
  ]);
  add('tactique-player','🗺️',['player'],'Tableau tactique – consultation','اللوحة التكتيكية – المشاهدة',[
    ['Comprendre les systèmes','Ouvrez le tableau tactique pour consulter les systèmes rendus accessibles à votre compte. Utilisez la lecture et les vues proposées pour comprendre les déplacements ; vous ne pouvez pas modifier les systèmes du coach.','فهم الخطط','افتح اللوحة التكتيكية لمشاهدة الخطط المتاحة لحسابك. استعمل العرض لفهم التحركات ولا يمكنك تعديل خطط المدرب.']
  ]);
  add('seances','📋',staff,'','',[
    ['Construire une séance','Créez un exercice avec objectif, durée, consignes et matériel, puis ajoutez les exercices à la séance de bibliothèque. Utilisez les ressources associées dans le planning ; conservez les originaux et adaptez les copies.','بناء حصة تدريبية','أنشئ تمريناً بالهدف والمدة والتعليمات والعتاد ثم أضفه إلى حصة المكتبة. استعمل الموارد في البرنامج واحتفظ بالأصول وعدّل النسخ.']
  ]);
  add('objectifs','🎯',['player','coach','manager','admin'],'','',[
    ['Exemple de progression','Objectif : améliorer les lancers francs ; référence 6 sur 10, cible 8 sur 10 dans les mêmes conditions. La joueuse propose ; le coach valide et ajoute des observations datées. Ne confondez pas objectif et résultat acquis.','مثال للتطور','الهدف تحسين الرميات الحرة: البداية 6 من 10 والهدف 8 من 10 في الظروف نفسها. تقترح اللاعبة ويصادق المدرب ويضيف ملاحظات مؤرخة. الهدف ليس نتيجة محققة.']
  ]);
  // Remplacer les anciennes consignes médicales génériques par le parcours actuel, distinct par rôle.
  for (const lang of ['fr','ar']) guides[lang].chapters.find(c=>c.id==='medical').items=[];
  add('medical','🩺',staff,'','',[
    ['Coordination sportive','Dans Suivi médical, consultez les disponibilités, restrictions et signalements. Le coach, responsable d’équipe et administrateur autorisé peuvent coordonner le suivi sans accéder aux notes cliniques privées.','التنسيق الرياضي','في المتابعة الطبية راجع الجاهزية والقيود والإشعارات. يمكن للمدرب ومسؤول الفريق والإداري المخول التنسيق دون قراءة الملاحظات السريرية الخاصة.'],
    ['Historique et anciens dossiers','Filtrez par joueuse et état (ouverts ou clôturés). Ouvrir le dossier permet de revoir les informations historiques autorisées. En l’absence de kiné désigné, Nouveau suivi sportif permet de saisir le motif signalé, la date, le retour estimé, l’état du certificat et les observations.','السجل والملفات السابقة','صفّ حسب اللاعبة والحالة المفتوحة أو المغلقة. افتح الملف لعرض المعلومات السابقة المسموح بها. عند غياب أخصائي معيّن يمكن فتح متابعة رياضية جديدة وإدخال السبب المبلغ عنه والتاريخ والعودة المتوقعة وحالة الشهادة والملاحظات.'],
    ['Affecter le kinésithérapeute','Le kiné crée son propre compte et confirme son e-mail. Dans Suivi médical, le responsable autorisé saisit cette adresse et confirme l’affectation à l’équipe. Le professionnel accède à son espace médical exclusif à sa prochaine connexion. Retirer l’accès conserve l’historique.','تعيين أخصائي العلاج الطبيعي','ينشئ الأخصائي حسابه ويؤكد بريده. يدخل المسؤول المخول عنوانه في المتابعة الطبية ويؤكد تعيينه للفريق. عند الدخول التالي يصل الأخصائي إلى فضائه الطبي فقط. سحب الوصول لا يحذف السجل.'],
    ['Retour sportif et réouverture','Sur un ancien dossier non repris par le kiné, la coche Retour à la disponibilité enregistre la reprise après confirmation de l’autorisation professionnelle requise. Décocher rouvre le dossier ; la date précédente reste dans le journal. Un dossier encore ouvert peut maintenir l’indisponibilité. Une date estimée n’autorise pas automatiquement le retour.','العودة الرياضية وإعادة الفتح','في الملف القديم الذي لم يستلمه الأخصائي، تسجل علامة العودة إلى الجاهزية بعد تأكيد الترخيص المهني المطلوب. إلغاء العلامة يعيد فتح الملف مع حفظ التاريخ السابق في السجل. ملف آخر مفتوح قد يبقي اللاعب غير جاهز. التاريخ المتوقع لا يسمح تلقائياً بالعودة.'],
    ['Parcours du kiné à transmettre au professionnel','Dans son espace, il peut reprendre un dossier historique, documenter bilan, interventions, objectifs et évolution, noter les références du certificat et valider le retour sous les conditions professionnelles requises. Les soins et notes cliniques restent privés ; le staff ne voit que les informations sportives autorisées.','مسار الأخصائي لإبلاغه','يمكن للأخصائي في فضائه استلام ملف قديم وتوثيق التقييم والتدخلات والأهداف والتطور ومراجع الشهادة وتأكيد العودة وفق الشروط المهنية المطلوبة. العلاجات والملاحظات السريرية خاصة ولا يرى الطاقم إلا المعلومات الرياضية المسموح بها.'],
    ['Confidentialité','Le module ne délivre aucun diagnostic, certificat ni autorisation médicale. N’exportez pas de données de santé vers des destinataires non autorisés.','السرية','لا يصدر التطبيق تشخيصاً أو شهادة أو ترخيصاً طبياً. لا تصدر البيانات الصحية لأشخاص غير مخولين.']
  ]);
  add('medical-player','🩺',['player'],'Ma disponibilité','جاهزيتي الرياضية',[
    ['Consulter ma disponibilité','Ouvrez Ma disponibilité pour voir votre propre statut sportif et vos restrictions éventuelles. Une date de retour estimée ne vaut pas autorisation médicale ; adressez vos questions au professionnel et au staff.','عرض جاهزيتي','افتح جاهزيتي لرؤية حالتك الرياضية والقيود الخاصة بك. التاريخ المتوقع ليس ترخيصاً طبياً؛ وجه استفساراتك إلى الأخصائي والطاقم.']
  ]);
  add('seasonpilot','📈',staff,'Pilotage de la saison','قيادة الموسم',[
    ['Analyser une période','Choisissez Du / Au, puis Afficher la période. Comparez victoires-défaites, points marqués/encaissés, tendances, présences, préparation et prochaines échéances. Recherchez une fiche pour examiner le suivi individuel.','تحليل فترة','اختر تاريخ البداية والنهاية ثم اعرض الفترة. قارن الفوز والخسارة والنقاط المسجلة والمتلقاة والاتجاهات والحضور والتحضير والمواعيد وابحث عن بطاقة لمتابعة الفرد.'],
    ['Rapport de saison','Consultez objectifs et contrôles des sources, puis Aperçu PDF ou téléchargement. Corrigez les données dans les modules d’origine ; le pilotage est une synthèse, pas une nouvelle saisie.','تقرير الموسم','راجع الأهداف ومصادر البيانات ثم عاين PDF أو نزّله. صحح البيانات في الأقسام الأصلية؛ لوحة القيادة ملخص وليست إدخالاً جديداً.']
  ]);
  add('champcenter','🏆',staff,'Championnat professionnel','البطولة الاحترافية',[
    ['Protéger le calendrier','Le calendrier chargé garde la version du compte autorisé ; si un autre appareil a modifié cette version, l’envoi est bloqué et la saisie locale conservée. Vérifiez les résultats avant de recharger ou de reprendre l’enregistrement. Le nom GCS hérité est affiché GSC ; aucun résultat n’est modifié par ce renommage.','حماية الروزنامة','تحتفظ الروزنامة بنسخة الحساب المخول؛ إذا عدّل جهاز آخر تلك النسخة يتوقف الإرسال وتبقى الإدخالات المحلية. راجع النتائج قبل إعادة التحميل أو استئناف الحفظ. يعرض الاسم القديم GCS باسم GSC دون تعديل النتائج.'],

    ['Calendrier et classement','Dans Championnat pro, consultez le classement, les rencontres par journée, résultats et comparaison aller-retour. Utilisez Gérer les résultats pour corriger le calendrier, les scores et les équipes. Contrôlez le barème et les forfaits/pénalités lorsqu’ils sont renseignés.','الرزنامة والترتيب','في البطولة الاحترافية تابع الترتيب والمباريات حسب الجولة والنتائج ومقارنة الذهاب والإياب. استعمل إدارة النتائج لتصحيح الرزنامة والنتائج والفرق. راجع سلم النقاط والغياب الجزائي والعقوبات عند تسجيلها.'],
    ['Objectif et adversaires','Indiquez le nombre d’équipes et l’objectif de points ; comparez la progression et filtrez un adversaire. Les résultats incohérents sont à corriger à la source avant de partager le PDF.','الهدف والمنافسون','حدد عدد الفرق وهدف النقاط وقارن التقدم وصفّ حسب المنافس. صحح النتائج غير المتسقة في المصدر قبل مشاركة PDF.']
  ]);
  add('staffcenter','👥',coaches,'Staff technique','الطاقم الفني',[
    ['Organiser le travail','Créez une responsabilité, mission, réunion ou décision ; renseignez domaine, responsable, date, priorité, état et consignes. Enregistrez la version et consultez l’historique.','تنظيم العمل','أنشئ مسؤولية أو مهمة أو اجتماعاً أو قراراً وحدد المجال والمسؤول والتاريخ والأولوية والحالة والتعليمات. احفظ النسخة وراجع السجل.'],
    ['Suivi et compte rendu','Ajoutez les résultats ou comptes rendus, liez un dossier si nécessaire et préparez le PDF pour le staff autorisé. Une responsabilité métier ne modifie pas les droits du compte.','المتابعة والمحضر','أضف النتائج أو المحاضر واربط ملفاً عند الحاجة وجهز PDF للطاقم المخول. المسؤولية المهنية لا تغير صلاحيات الحساب.']
  ]);
  add('commcenter','💬',['coach','admin','player'],'Communication interne','التواصل الداخلي',[
    ['Lire et confirmer','Lisez annonces, consignes, convocations et rappels destinés à votre compte. Confirmez la lecture si demandé ; cela ne constitue pas une présence à l’entraînement ni une confirmation officielle de participation.','القراءة والتأكيد','اقرأ الإعلانات والتعليمات والاستدعاءات والتذكيرات المرسلة لحسابك. أكد القراءة عند الطلب؛ هذا لا يعني حضور التدريب أو تأكيد المشاركة رسمياً.']
  ]);
  add('comm-publish','📨',coaches,'Publier et suivre les communications','نشر الرسائل ومتابعتها',[
    ['Publier','Dans Communication, choisissez type, destinataires, titre, priorité, date, heure et lieu si utiles, rédigez le message puis Publier dans l’application. Vérifiez les destinataires avant envoi.','النشر','في التواصل اختر النوع والمستلمين والعنوان والأولوية والتاريخ والوقت والمكان عند الحاجة ثم اكتب الرسالة وانشرها في التطبيق. راجع المستلمين قبل النشر.'],
    ['Suivre les confirmations','Ouvrez la publication et le suivi des confirmations. Une lecture ne modifie pas automatiquement les présences ni les résultats.','متابعة التأكيدات','افتح المنشور وتابع التأكيدات. القراءة لا تغير الحضور أو النتائج تلقائياً.']
  ]);
  add('notifications','🔔',['coach','admin','player'],'Notifications et installation mobile','الإشعارات وتثبيت التطبيق',[
    ['Installer sur iPhone / Android','Sur iPhone, ouvrez le site dans Safari, Partager puis Sur l’écran d’accueil. Sur Android, utilisez Installer l’application si proposé ou le menu du navigateur. Ouvrez ensuite Coach TOUG Pro depuis son icône.','التثبيت على آيفون وأندرويد','على آيفون افتح الموقع في Safari ثم مشاركة وإضافة إلى الشاشة الرئيسية. على أندرويد استعمل تثبيت التطبيق إن ظهر أو قائمة المتصفح. افتح Coach TOUG Pro من الأيقونة.'],
    ['Activer et tester les push','Ouvrez Notifications, sélectionnez Activer les notifications push et autorisez-les dans le système ; utilisez Envoyer un test si disponible. Vérifiez les permissions de l’appareil si rien n’arrive. Les notifications locales et push ne sont pas identiques ; les push dépendent du navigateur, de l’appareil et du service. Un test accepté par le service ne prouve pas la réception : contrôlez l’appareil fermé. Les rencontres à venir 0–0 ou sans score déclenchent les rappels ; les réunions réservées au staff sont exclues de l’espace joueur.','تفعيل واختبار الإشعارات','افتح الإشعارات وفعّل Push واسمح بها في النظام ثم أرسل اختباراً إذا توفر. راجع إعدادات الجهاز إن لم تصل. الإشعارات المحلية وPush مختلفتان وتعتمد Push على المتصفح والجهاز والخدمة. قبول الاختبار من الخدمة لا يثبت وصوله؛ تحقق من الهاتف بعد إغلاق التطبيق. تشمل التنبيهات المباريات القادمة دون نتيجة أو 0–0، وتستبعد اجتماعات الطاقم من فضاء اللاعب.'],
    ['Consulter les alertes','Filtrez les notifications non lues ou toutes, ouvrez la rubrique associée et vérifiez les échéances. L’écran verrouillé ne doit pas révéler le contenu privé.','عرض التنبيهات','صفّ الإشعارات غير المقروءة أو الكل وافتح القسم المرتبط وراجع المواعيد. لا تعرض شاشة القفل محتوى خاصاً.']
  ]);
  add('offline','📶',['coach','admin','player'],'Programme hors connexion','البرنامج دون إنترنت',[
    ['Préparer avant de partir','Connecté à Internet sur un appareil personnel, ouvrez Hors connexion et définissez une phrase secrète de 10 caractères minimum. Confirmez et préparez la copie chiffrée, puis vérifiez qu’elle s’ouvre.','التحضير قبل الانطلاق','مع الإنترنت وعلى جهاز شخصي افتح دون اتصال وحدد عبارة سرية لا تقل عن 10 أحرف وأكدها وجهز النسخة المشفرة ثم تحقق من فتحها.'],
    ['Lire le planning sans réseau','La copie contient 15 jours de séances et prochaines rencontres, expire après 24 h et reste en lecture seule. Elle n’inclut pas présences, statistiques, notes ou dossiers médicaux. Les rencontres 0–0 à venir sont incluses, les réunions staff exclues de la copie joueur. Actualisez-la en ligne après contrôle des droits ; retirer la copie locale ne supprime pas les données du club.','قراءة البرنامج دون شبكة','تحتوي النسخة على 15 يوماً من الحصص والمباريات المقبلة وتنتهي بعد 24 ساعة وهي للقراءة فقط. لا تتضمن الحضور أو الإحصائيات أو الملاحظات أو الملفات الطبية. تشمل المباريات المقبلة 0–0 وتستبعد اجتماعات الطاقم من نسخة اللاعب. حدّثها عبر الإنترنت بعد التحقق من الصلاحيات؛ إزالة النسخة المحلية لا تحذف بيانات النادي.']
  ]);
  add('performanceadv','🎯',staff,'Performance avancée','الأداء المتقدم',[
    ['Analyse individuelle','Choisissez joueur et périmètre ; consultez moyennes, historique et progression, puis comparez deux rencontres. Les fiches non exploitables sont signalées ; une valeur manquante ne vaut pas zéro.','التحليل الفردي','اختر اللاعب والفترة وراجع المتوسطات والسجل والتطور ثم قارن مباراتين. تظهر البطاقات غير القابلة للاستعمال؛ القيمة الناقصة ليست صفراً.'],
    ['Cartographie des tirs','Choisissez un match puis le résultat et la période des tirs ; placez les marqueurs sur le terrain ou entrez les coordonnées. Enregistrez les tirs. Cette carte est indépendante et ne modifie ni le score ni les statistiques officielles.','خريطة التسديد','اختر المباراة ونتيجة التسديدة والفترة وضع العلامات على الملعب أو أدخل الإحداثيات ثم احفظ. الخريطة مستقلة ولا تعدل النتيجة أو الإحصائيات الرسمية.']
  ]);
  add('physicalload','💪',staff,'Charge et récupération','الحمل والاسترجاع',[
    ['Relevé réel','Sélectionnez le joueur, la période et une séance synchronisée. Notez la durée individuelle réelle et le RPE déclaré de 0 à 10, confirmez la réalisation et enregistrez. Exemple : 60 min × RPE 5 = 300 unités arbitraires.','الحمل الفعلي','اختر اللاعب والفترة والحصة المتزامنة. سجل المدة الفردية الفعلية والجهد المدرك من 0 إلى 10 وأكد الإنجاز واحفظ. مثال 60 دقيقة × 5 = 300 وحدة اعتبارية.'],
    ['Récupération','Saisissez le ressenti du jour (fatigue, qualité du sommeil, récupération perçue) lorsque déclaré. Consultez l’historique et la vue équipe. Ces indicateurs ne donnent ni diagnostic, ni score de risque, ni sélection automatique.','الاسترجاع','سجل شعور اليوم من التعب والنوم والاسترجاع عند التصريح به. راجع السجل وعرض الفريق. لا تقدم المؤشرات تشخيصاً أو درجة خطر أو اختياراً تلقائياً.']
  ]);
  add('rotations','🔄',staff,'Rotations et temps de jeu','التبديلات ووقت اللعب',[
    ['Préparer les rotations','Choisissez la rencontre, mode Prévisionnel ou Réel observé, la période et le nombre de périodes. Sélectionnez le cinq de départ et validez.','تحضير التبديلات','اختر المباراة والوضع المتوقع أو الفعلي والفترة وعدد الفترات. اختر الخماسي الأساسي وأكده.'],
    ['Relever les changements','Entrez le temps restant MM:SS, le sortant et l’entrant, ajoutez le changement. Corrigez le dernier remplacement si nécessaire, validez la couverture et cochez Match terminé uniquement si toutes les périodes et prolongations sont complètes. Enregistrez le dossier ; prévu et réel restent séparés.','تسجيل التبديلات','أدخل الوقت المتبقي والدخول والخروج وأضف التبديل. صحح آخر تبديل عند الحاجة وأكد تغطية الفترة ولا تشر إلى انتهاء المباراة إلا بعد اكتمال كل الفترات والإضافات. احفظ الملف؛ المتوقع والفعلي منفصلان.']
  ]);
  add('collective','📊',staff,'Efficacité collective','الفعالية الجماعية',[
    ['Analyser les cinq','Sélectionnez la rencontre avec rotations réelles et un intervalle. Saisissez les scores cumulés au début et à la fin, ainsi que les possessions si réellement relevées. Enregistrez puis examinez les associations de cinq et le plus/minus.','تحليل الخماسي','اختر مباراة ذات تبديلات فعلية وفترة زمنية. سجل النتيجة التراكمية في البداية والنهاية والاستحواذات إن كانت مرصودة فعلاً. احفظ ثم راجع الخماسي وفارق النقاط.'],
    ['Interprétation','Le plus/minus mesure le différentiel de points pendant l’intervalle. ORtg/DRtg sont les points marqués/encaissés par 100 possessions lorsqu’elles sont connues. Si les rotations changent, utilisez Reprendre les rotations mises à jour et contrôlez les relevés ; ne déduisez pas une qualité individuelle d’un petit échantillon.','التفسير','يقيس فارق النقاط الفرق خلال الفترة. ORtg وDRtg هما النقاط المسجلة والمتلقاة لكل 100 استحواذ عندما تكون معلومة. عند تغير التبديلات استعد النسخة المحدثة وراجع السجلات ولا تحكم على لاعب من عينة صغيرة.']
  ]);
  add('matchlive','⏱️',staff,'Feuille intelligente en direct','ورقة المباراة المباشرة',[
    ['Avant l’entre-deux','Choisissez le match synchronisé, la période et le cinq de départ. Démarrez ou arrêtez le chronomètre en suivant le chronomètre officiel ; rectifiez le temps si nécessaire.','قبل البداية','اختر المباراة المتزامنة والفترة والخماسي الأساسي. شغّل أو أوقف الساعة وفق الساعة الرسمية وصحح الوقت عند الحاجة.'],
    ['Pendant le match','Sélectionnez le joueur, enregistrez LF +1, +2, +3, tirs manqués et autres actions disponibles. Saisissez aussi score adverse, possessions réellement relevées et remplacements. Utilisez Annuler dernière action si erreur et synchronisez.','أثناء المباراة','اختر اللاعب وسجل الرمية الحرة +1 والنقطتين والثلاث والتسديدات الضائعة وبقية الإجراءات المتاحة. سجل نتيجة الخصم والاستحواذات المرصودة والتبديلات. تراجع عن آخر إجراء عند الخطأ وزامن.'],
    ['Après-match','Validez les périodes et leur couverture, puis comparez le relevé au score officiel. Transmettre rotations et efficacité permet d’alimenter ces dossiers après contrôle ; ouvrez le bilan automatique pour vérifier les sources. En cas de conflit, conservez le brouillon et sa sauvegarde JSON avant de choisir une version.','بعد المباراة','أكد الفترات وتغطيتها ثم قارن السجل بالنتيجة الرسمية. إرسال التبديلات والفعالية يغذي ملفاتهما بعد المراجعة. افتح الحصيلة التلقائية للتحقق من المصادر. عند التعارض احتفظ بالمسودة ونسخة JSON قبل اختيار النسخة.']
  ]);
  add('postmatch','📋',staff,'Bilan automatique après-match','الحصيلة التلقائية بعد المباراة',[
    ['Contrôler avant de diffuser','Sélectionnez la rencontre ; contrôlez les sources, évolution du score, objectifs, plan de jeu, performances et rotations. Corrigez les sources signalées dans leurs rubriques et actualisez. Consultez les points de contrôle du staff et l’aperçu PDF avant partage.','المراجعة قبل النشر','اختر المباراة وراجع المصادر وتطور النتيجة والأهداف وخطة اللعب والأداء والتبديلات. صحح المصادر المشار إليها في أقسامها وحدّثها. راجع نقاط مراقبة الطاقم ومعاينة PDF قبل المشاركة.'],
    ['Préserver les résultats','La réinitialisation d’un match contenant un résultat ou une fiche est bloquée. Corrigez uniquement les champs nécessaires. La sélection automatique utilise les pointages renseignés et exclut les joueuses archivées ou indisponibles ; contrôlez la liste avant de la diffuser.','حماية النتائج','تمنع إعادة ضبط مباراة تحتوي على نتيجة أو بطاقة مسجلة. صحح فقط الحقول اللازمة. يعتمد الاختيار التلقائي على الحضور المسجل ويستبعد اللاعبات المؤرشفات أو غير المتاحات؛ راجع القائمة قبل نشرها.']
  ]);
  add('scouting','🔎',staff,'Scouting des adversaires','دراسة المنافسين',[
    ['Dossier adverse','Choisissez un adversaire ou ajoutez-en un non programmé. Relevez forces, faiblesses, tendances offensives et défensives, joueurs clés, transition et rebond. Enregistrez des observations datées avec source.','ملف المنافس','اختر منافساً أو أضف منافساً غير مبرمج. سجل نقاط القوة والضعف والاتجاهات الهجومية والدفاعية واللاعبين الأساسيين والتحول والمتابعة. احفظ ملاحظات مؤرخة مع المصدر.'],
    ['Plan de jeu','Copiez une note existante, associez les systèmes tactiques et préparez les réponses offensives/défensives. Enregistrez le scouting puis ouvrez le dossier avant-match ; les originaux restent intacts.','خطة اللعب','انسخ ملاحظة موجودة واربط الخطط التكتيكية وأعد الردود الهجومية والدفاعية. احفظ الدراسة وافتح ملف قبل المباراة؛ تبقى الأصول دون تغيير.']
  ]);
  add('videoanalysis','🎬',staff,'Analyse vidéo','تحليل الفيديو',[
    ['Liens et confidentialité','Utilisez un lien HTTPS stable sans jeton, signature ni identifiant, y compris dans la partie après #. Les fichiers vidéo locaux ne sont pas envoyés au serveur ; seuls références et repères sont conservés.','الروابط والخصوصية','استعمل رابط HTTPS ثابتاً دون رمز دخول أو توقيع أو بيانات اعتماد، حتى بعد #. لا ترسل ملفات الفيديو المحلية إلى الخادم؛ تحفظ فقط المراجع والعلامات الزمنية.'],
    ['Créer un dossier','Nommez la nouvelle analyse, associez éventuellement une rencontre et choisissez un fichier vidéo local ou un lien HTTPS autorisé. Le fichier local n’est pas automatiquement téléversé ; il peut devoir être rechargé sur l’appareil.','إنشاء ملف','سمّ التحليل الجديد واربط مباراة عند الحاجة واختر ملف فيديو محلياً أو رابط HTTPS مصرحاً به. الملف المحلي لا يرفع تلقائياً وقد يلزم فتحه مجدداً على الجهاز.'],
    ['Séquences et corrections','Repérez début et fin au format MM:SS, indiquez phase, titre, observation et consigne. Associez une observation scouting, un système, un exercice ou une séance. Ajoutez la séquence, enregistrez le dossier et filtrez les séquences pour le travail du staff.','المقاطع والتصحيحات','حدد البداية والنهاية بصيغة دقيقة وثانية وسجل المرحلة والعنوان والملاحظة والتوجيه. اربط ملاحظة أو خطة أو تمريناً أو حصة. أضف المقطع واحفظ الملف وصفّ المقاطع لعمل الطاقم.']
  ]);
  add('decision','🧭',staff,'Aide à la décision','المساعدة على اتخاذ القرار',[
    ['Préparer la sélection','Consultez les informations disponibles sur l’effectif, les présences, la disponibilité et les statistiques. Vérifiez chaque source et discutez des choix avec le staff. Les indicateurs ne remplacent pas le jugement du coach ni l’autorisation médicale.','تحضير الاختيار','راجع معلومات الفريق والحضور والجاهزية والإحصائيات. تحقق من كل مصدر وناقش الاختيارات مع الطاقم. المؤشرات لا تعوض حكم المدرب أو الترخيص الطبي.']
  ]);
  add('matchbrief','📋',staff,'Avant et après-match','قبل وبعد المباراة',[
    ['Préparer','Ouvrez le dossier avant-match, choisissez la rencontre, préparez la liste, le cinq de départ, les objectifs, le plan de jeu et les systèmes utiles. Enregistrez et partagez seulement les informations autorisées.','التحضير','افتح ملف قبل المباراة واختر اللقاء وحضر القائمة والخماسي والأهداف وخطة اللعب والخطط المفيدة. احفظ وشارك فقط المعلومات المسموح بها.'],
    ['Débriefer','Après la rencontre, comparez objectifs et faits observés, ajoutez les observations et axes de travail, puis préparez les corrections pour la prochaine séance. Vérifiez le score et les données avant le rapport.','استخلاص الدروس','بعد المباراة قارن الأهداف بالوقائع المرصودة وأضف الملاحظات ومحاور العمل وجهز التصحيحات للحصة القادمة. راجع النتيجة والبيانات قبل التقرير.']
  ]);
  add('backups','💾',coaches,'Sauvegardes et récupération sécurisée','النسخ الاحتياطية والاسترجاع الآمن',[
    ['Sauvegarde cloud manuelle','Ouvrez Sauvegardes & données ; vérifiez le club, l’équipe et le compte. Nommez l’archive puis Créer une sauvegarde cloud. Sélectionnez l’archive datée et consultez ses compteurs et son empreinte de vérification.','نسخة سحابية يدوية','افتح النسخ الاحتياطية والبيانات وتحقق من النادي والفريق والحساب. سمّ الأرشيف وأنشئ نسخة سحابية. اختر الأرشيف المؤرخ وراجع العدادات وبصمة التحقق.'],
    ['Sauvegarde automatique à 02 h (Alger)','Dans Sauvegarde automatique, activez la programmation pour votre compte et équipe. Elle fonctionne même déconnecté ; chaque club doit activer son propre périmètre. Vérifiez l’état, la dernière vérification et la capacité. Les archives inchangées peuvent être réutilisées ; aucune suppression automatique. Mettre en pause conserve les archives.','النسخ التلقائي الساعة 02 بتوقيت الجزائر','في النسخ التلقائي فعّل الجدولة لحسابك وفريقك. تعمل حتى عند عدم الاتصال ويجب على كل ناد تفعيل نطاقه. راجع الحالة وآخر تحقق والسعة. يمكن إعادة استعمال الأرشيف غير المتغير ولا حذف تلقائياً. الإيقاف المؤقت يحفظ الأرشيفات.'],
    ['Exporter et vérifier','Choisissez une archive. Saisissez deux fois le même mot de passe distinct de 10 caractères minimum. Cochez les photos si souhaité, puis touchez Préparer l’archive chiffrée. Contrôlez le nombre de fichiers manquants. Touchez Télécharger l’archive ou, si proposé, utilisez le menu de partage pour enregistrer dans Fichiers. Conservez le mot de passe séparément. Pour contrôler le fichier, saisissez son mot de passe dans le premier champ puis touchez Vérifier un fichier chiffré.','التصدير والتحقق','اختر أرشيفاً وأدخل كلمة مرور خاصة بالنسخة لا تقل عن 10 أحرف مرتين. فعّل الصور إذا رغبت ثم اضغط على تحضير الأرشيف المشفّر. راجع عدد الملفات الناقصة ثم اضغط على تنزيل الأرشيف، أو استخدم قائمة المشاركة إن توفرت للحفظ في تطبيق الملفات. احتفظ بكلمة المرور منفصلة عن الملف. للتحقق أدخل كلمة المرور في الخانة الأولى واختر التحقق من ملف مشفّر.'],
    ['Récupération sans écrasement','Sélectionnez une archive en ligne, choisissez les modules proposés, Simuler la restauration puis Récupérer les éléments manquants uniquement après contrôle. Les données déjà présentes ne sont pas écrasées ; un conflit bloque la récupération et une archive de sécurité est créée avant l’écriture.','استرجاع دون الكتابة فوق البيانات','اختر أرشيفاً عبر الإنترنت وحدد الأقسام المتاحة وحاكِ الاسترجاع ثم استرجع العناصر الناقصة فقط بعد المراجعة. لا تستبدل البيانات الموجودة؛ يمنع التعارض الاسترجاع وتُنشأ نسخة أمان قبل الكتابة.'],
    ['Périmètre réel et limites','La récupération automatique concerne systèmes tactiques, exercices, séances de bibliothèque et notes/scouting privés du coach. Effectif, présences, matchs, statistiques et objectifs sont archivés pour récupération contrôlée, pas restaurés automatiquement. Les archives médicales cliniques sont séparées et privées côté serveur, sans export/restauration par le coach. Les médias sont des références et non des fichiers binaires. Les archives sont dans le même projet Supabase ; elles ne constituent pas une sauvegarde indépendante hors site.','النطاق والحدود','الاسترجاع التلقائي يخص الخطط والتمارين وحصص المكتبة وملاحظات المدرب الخاصة. تحفظ بيانات الفريق والحضور والمباريات والإحصائيات والأهداف لاسترجاع مراقب لا تلقائي. الأرشيف الطبي السريري منفصل وخاص بالخادم دون تصدير أو استرجاع من المدرب. الوسائط مراجع وليست ملفات ثنائية. الأرشيفات في مشروع Supabase نفسه وليست نسخة مستقلة خارجه.']
  ]);
  add('admin','🔑',['admin','coach'],'','',[
    ['Administration multi-club','La Gestion des clubs est exclusivement réservée à l’administrateur de plateforme. Créez ou sélectionnez le club et l’équipe, choisissez un compte existant, attribuez le rôle voulu et vérifiez son périmètre. Les coaches utilisent Comptes & accès uniquement selon leurs droits. N’attribuez pas un compte à une autre équipe pour résoudre un problème d’affichage.','إدارة عدة أندية','إدارة الأندية مخصصة لمسؤول المنصة فقط. أنشئ أو اختر النادي والفريق وحدد حساباً موجوداً وامنحه الدور المطلوب وتحقق من نطاقه. يستعمل المدرب الحسابات والصلاحيات وفق حقوقه فقط. لا تربط حساباً بفريق آخر لحل مشكلة عرض.']
  ]);
  add('workflow','📅',staff,'Routine pratique du staff','روتين عمل الطاقم',[
    ['Avant la semaine','Contrôlez calendrier, disponibilité et objectifs ; préparez les séances, les systèmes et les missions du staff.','قبل الأسبوع','راجع الرزنامة والجاهزية والأهداف وحضر الحصص والخطط ومهام الطاقم.'],
    ['À chaque séance','Ouvrez le planning, pointez les présences, notez les observations et la charge réellement réalisée. Synchronisez et vérifiez le résultat.','في كل حصة','افتح البرنامج وسجل الحضور والملاحظات والحمل الفعلي ثم زامن وتحقق من النتيجة.'],
    ['À chaque rencontre','Préparez scouting, convocation, dossier avant-match et cinq ; relevez les actions puis vérifiez le bilan et le classement. En fin de semaine, consultez Pilotage saison et vérifiez les sauvegardes si votre rôle le permet.','في كل مباراة','حضّر دراسة المنافس والاستدعاء وملف قبل المباراة والخماسي؛ سجل الأحداث ثم راجع الحصيلة والترتيب. نهاية الأسبوع راجع قيادة الموسم والنسخ الاحتياطية إذا سمحت صلاحياتك.']
  ]);
  add('securite','🛡️',['all'],'','',[
    ['Synchronisation ou problème de version','Vérifiez Internet, le club et l’équipe. Dans Sauvegardes & données, ouvrez Synchronisation Supabase puis Réessayer les saisies en attente. Les saisies restent attachées à leur compte et à leur équipe ; les anciennes saisies sans équipe confirmée ne sont pas envoyées automatiquement. Vérifiez la liste et confirmez seulement la bonne équipe. Si une erreur subsiste, conservez le brouillon ou l’archive disponible. Fermez et rouvrez l’application seulement après avoir vérifié les saisies non enregistrées ; ne réinitialisez pas les données.','المزامنة أو مشكلة الإصدار','تحقق من الإنترنت والنادي والفريق. في النسخ الاحتياطي والبيانات افتح مزامنة Supabase ثم أعد محاولة إرسال الإدخالات المعلقة. تبقى الإدخالات مرتبطة بالحساب والفريق ولا ترسل الإدخالات القديمة دون فريق مؤكد تلقائياً. راجع القائمة وأكد الفريق الصحيح فقط. إن استمر الخطأ احتفظ بالمسودة أو الأرشيف المتاح. أغلق وأعد فتح التطبيق بعد مراجعة الإدخالات غير المحفوظة ولا تعِد تهيئة البيانات.'],
    ['Guide à jour','Mise à jour du 31 décembre 2026. Certaines fonctions demandent une connexion et un rôle autorisé ; ce guide explique les modules existants, pas des fonctionnalités futures.','الدليل المحدث','تحديث 31 ديسمبر 2026. تتطلب بعض الوظائف الاتصال ودوراً مخولاً؛ يشرح هذا الدليل الوظائف الحالية لا المستقبلية.']
  ]);
  add('matchs','🏀',staff,'','',[
    ['Feuille de match et impression','Les joueuses non convoquées ne sont pas présumées présentes. Un taux inconnu apparaît « — ». Les joueuses archivées ne figurent pas dans les nouvelles listes de non-convoquées ; une ancienne convocation conserve ses noms et licences. Vérifiez l’aperçu avant impression.','ورقة المباراة والطباعة','عدم الاستدعاء لا يعني الحضور. تظهر نسبة الحضور غير المعروفة بشرطة. لا تظهر اللاعبات المؤرشفات في قوائم عدم الاستدعاء الجديدة؛ وتبقى أسماء وأرقام رخص الاستدعاءات القديمة. راجع المعاينة قبل الطباعة.']
  ]);
  add('backups','💾',coaches,'','',[
    ['Clubs existants','La programmation des comptes administrateurs existants avec espace de travail USMA, MCA et Test a été activée et les premières archives vérifiées. Un nouveau compte ou une nouvelle équipe doit activer sa propre programmation.','الأندية الحالية','تم تفعيل الجدولة لحسابات مسؤولي الأندية الحالية التي لها مساحة عمل USMA وMCA وTest والتحقق من الأرشيفات الأولى. يجب تفعيل الجدولة لكل حساب أو فريق جديد.']
  ]);
  add('calendrier','📅',staff,'Calendrier et classement','التقويم والترتيب',[
    ['Bilan et classement','Un score 0–0, une égalité non confirmée ou un score incompatible avec la décision déclarée ne constitue pas un résultat final. Une victoire ou défaite déclarée sans score compte dans le bilan, mais pas dans les moyennes de points. Les forfaits sont séparés ; vérifiez les pénalités dans Championnat.','الحصيلة والترتيب','نتيجة 0–0 أو التعادل غير المؤكد أو تعارض النتيجة مع القرار المعلن ليست نتيجة نهائية. الفوز أو الخسارة المعلنان دون نتيجة رقمية يحسبان في الحصيلة دون متوسط النقاط. يحسب الانسحاب منفصلاً وتراجع العقوبات في البطولة.']
  ]);
  add('notifications','🔔',['coach','admin','player'],'','',[
    ['Vérifier la réception réelle','Dans l’application installée, active les push sur ton appareil personnel, clique Envoyer un test, ferme l’application, attends environ cinq minutes puis touche la notification. Actualise Notifications : le serveur peut accepter l’envoi sans que l’appareil le reçoive ; le contrôle local distingue présentation au système et ouverture.','التحقق من الاستلام الفعلي','من التطبيق المثبت فعّل الإشعارات على جهازك الشخصي وأرسل اختباراً ثم أغلق التطبيق وانتظر نحو خمس دقائق واضغط على الإشعار. حدّث صفحة الإشعارات: قبول الخادم ليس إثباتاً للاستلام؛ يفرق الفحص المحلي بين عرض الإشعار للنظام وفتحه.']
  ]);
  add('backups','💾',coaches,'','',[
    ['Récupération sportive sans écrasement','Sélectionne une archive puis Simuler la récupération sportive. Les séances et matchs de ton compte et les pointages/statistiques dont les parents sont disponibles peuvent être réinsérés avec leurs identifiants. Les lignes existantes et les conflits ne sont pas remplacés. Confirme seulement si nécessaire ; une archive de sécurité précède chaque récupération. Relance la simulation après les parents.','استرجاع البيانات الرياضية دون استبدال','اختر أرشيفاً ثم حاكِ الاسترجاع الرياضي. يمكن استرجاع الحصص والمباريات التابعة لحسابك والحضور والإحصائيات التي تتوفر سجلاتها المرتبطة. لا تستبدل السجلات الموجودة أو المتعارضة. أكد فقط عند الضرورة؛ ينشأ أرشيف أمان قبل كل استرجاع. أعد المحاكاة بعد استرجاع السجلات الأساسية.'],
    ['Photos et justificatifs dans la copie chiffrée','Dans Sauvegardes, coche Inclure les photos et justificatifs, choisis un mot de passe personnel et exporte. Les fichiers sont chiffrés avec l’archive, empreinte vérifiée ; les éléments indisponibles sont explicitement signalés. Conserve le fichier sur un support distinct. Pour récupérer un fichier encore référencé, vérifie la copie puis utilise Récupérer uniquement les fichiers manquants. Les fichiers présents restent intacts.','الصور والمبررات في النسخة المشفرة','في النسخ الاحتياطي اختر تضمين الصور والمبررات وحدد كلمة مرور شخصية وصدّر الملف. تشفر الملفات مع الأرشيف وتفحص البصمة ويشار صراحة إلى الملفات غير المتوفرة. احتفظ بالملف على وسيط مستقل. لاسترجاع ملف لا يزال مرجعياً تحقق من النسخة ثم استرجع الملفات الناقصة فقط. تبقى الملفات الموجودة دون تغيير.']
  ]);
  // Numérotation commune, en conservant le dépannage en fin de liste.
  for (const lang of ['fr','ar']) {
    guides[lang].chapters.forEach((ch,i)=>{ch.title=(i+1)+'. '+ch.title.replace(/^\d+\.\s*/, '');});
  }

  const english = {
    connexion: ['Sign-in and account', 'Sign in with your existing email and password, or use the Google account already linked to Coach TOUG Pro. A new account needs an administrator to grant access to a club and team. Use Sign out on this device to keep your other devices connected.'],
    dashboard: ['Dashboard', 'Check the active club, team and season before entering data. Use the dashboard shortcuts to open the underlying records.'],
    effectif: ['Roster and player profiles', 'Add a player, then check their jersey number, position, availability and licence number in the roster. Scroll the table to see additional columns on a phone.'],
    presences: ['Sessions and attendance', 'Select or create the session, record the attendance status for each player, then save the sheet and check the history. A missing mark should be checked before it is reported as an absence.'],
    planning: ['Training schedule', 'Choose a start date and training days for the week. Add the venue, time, objectives and duration. You can link drills and tactical plays from the library.'],
    matchs: ['Games, call-ups and scoresheets', 'Select the game and the eligible players. Verify jersey and licence numbers, record the game score and individual statistics, then preview the PDF. Enter playing time only when it is known.'],
    stats: ['Statistics and calculations', 'Select a game or the full season. Check how many games contributed to an average and compare the summary with the original scoresheets.'],
    pct: ['Percentage calculator', 'Enter makes and attempts to calculate shooting percentage. For the shot chart, enter both values for each zone.'],
    tactique: ['Tactics board', 'Choose full or half court. Place players and the ball, add steps, draw movements and passes, then preview playback. Save the play under a clear name and verify each step before sharing.'],
    seances: ['Drill library and notes', 'Filter drills by category, add them to your session and save the plan. Use separate notes to track observations over time.'],
    'player-space': ['Player space', 'Check your personal attendance, statistics and team results. Send absence documents or goal updates using the controls available to your account.'],
    objectifs: ['Goals and progression', 'Set an observable goal, target and deadline. Review updates with the player. Publish only the goals the player should see in their personal space.'],
    medical: ['Medical follow-up', 'Open the medical module with an authorised role. Keep medical details in the restricted module and share only the sporting availability needed by staff.'],
    rapports: ['Reports and PDF', 'Choose a report and confirm the date, team, game or player in its preview. Use the print menu to save it as a PDF.'],
    admin: ['Accounts, clubs and access', 'Use your authorised management area to review account assignments. Platform administrators can manage clubs and grant the appropriate club-level roles. Verify the target club and team before saving.'],
    securite: ['Security and troubleshooting', 'Check your network, account and active team before retrying a failed sync. Use Backups & data to review pending entries. Never share account or archive passwords.'],
    'tactique-player': ['Shared tactics board', 'Open a play shared with your team. Review each step and its coaching instructions in read-only mode.'],
    'medical-player': ['My availability', 'Check the sporting availability information shown in your personal space. Contact the authorised staff when a correction is needed.'],
    seasonpilot: ['Season management', 'Set the date range and review recent results, upcoming events, attendance and data coverage. Open the source module to correct an entry.'],
    champcenter: ['League centre', 'Compare the standings, rounds and opponents. Correct results in Schedule and standings. A target simulation is for planning.'],
    staffcenter: ['Coaching staff', 'Assign responsibilities and tasks with a due date, organise meetings and save decisions. Review the version history for changes.'],
    commcenter: ['Team communication', 'Read announcements, instructions and call-ups for your team. Acknowledge the message when required. Attendance is recorded separately.'],
    'comm-publish': ['Publishing and acknowledgements', 'Choose the recipients, review the message, then publish. Verify who has acknowledged it in the tracking panel.'],
    notifications: ['Notifications and installation', 'Install from Safari’s Home Screen menu on iPhone or Chrome’s install menu on Android. Open the installed app, enable push notifications on your personal device, send a test and tap it when it arrives. Refresh to check which steps were recorded.'],
    offline: ['Offline schedule', 'Prepare an encrypted 15-day schedule copy on a protected personal device. The copy expires after 24 hours and is read-only.'],
    performanceadv: ['Advanced performance', 'Choose a player and games to analyse. Record shot locations separately and use the game comparison to review changes. Shot entries do not change the official scoresheet.'],
    physicalload: ['Workload and recovery', 'Record actual minutes and the player’s reported effort. Add fatigue, sleep or recovery observations as available. Missing values should stay blank.'],
    rotations: ['Rotations and playing time', 'Choose planned or observed rotations. Set the starting five, record substitutions at the game-clock time and confirm only the time covered by the record.'],
    collective: ['Team efficiency', 'Use observed lineups and enter the score at each interval boundary. Enter possessions when known. Interpret plus/minus together with the time and context.'],
    matchlive: ['Live game tracker', 'Align the app timer with the venue clock, confirm the lineup and record events. After the game, synchronise the tracker before saving any missing rotation or efficiency files.'],
    postmatch: ['Automatic post-game review', 'Review the saved score, goals and performance indicators in the post-game summary. Check any source identified as incomplete.'],
    scouting: ['Opponent scouting', 'Record the opponent’s tendencies and the source of each observation. Use the resulting file to prepare your own game plan.'],
    videoanalysis: ['Video analysis', 'Create a private file, choose a local video or authorised link and record timestamps, observations and corrections. Re-select the local video on each device.'],
    decision: ['Coach decision support', 'Review availability, attendance and individual indicators for the chosen game. Save a private call-up draft and confirm the official roster separately.'],
    matchbrief: ['Pre-game and post-game', 'Prepare your game plan, goals and expected rotations. After the match, compare the plan with the saved results and record coaching adjustments.'],
    backups: ['Backups and safe recovery', 'Check recent cloud backups. Prepare an encrypted copy with photos and referenced documents when needed, download it and verify it on your device. Keep its password separately. Preview recovery before adding missing records.'],
    workflow: ['Staff workflow', 'Before the week, check the schedule and roster. After each session, record attendance and training details. After each game, verify the score, statistics and standings.'],
    calendrier: ['Schedule and standings', 'Enter opponents, dates, venues and confirmed scores. Review standings against recorded results. Check unresolved or conflicting scores before printing a report.']
  };
  guides.en = {
    title: 'CoachPro help centre',
    subtitle: 'Learn how to enter information and manage your basketball season.',
    search: 'Search the guide…',
    print: 'Print / Save as PDF',
    intro: 'Choose a section or search by keyword. The guide shows sections available to your account role.',
    roles: {player:'Player space', manager:'Team manager', coach:'Coach / assistant coach', admin:'Administrator'},
    chapters: guides.fr.chapters.map(({id, icon, roles}, index) => {
      const [title, explanation] = english[id];
      return {id, icon, roles, title:(index + 1) + '. ' + title, items:[[title, explanation]]};
    })
  };

  function currentRole() {
    try {
      if (typeof estJoueuse === 'function' && estJoueuse()) return 'player';
      if (typeof estResponsableEquipe === 'function' && estResponsableEquipe()) return 'manager';
      if (typeof estAdminPlateforme === 'function' && estAdminPlateforme()) return 'admin';
      return 'coach';
    } catch (_) { return 'coach'; }
  }
  function roleLabel(lang, role) { return guides[lang].roles[role] || guides[lang].roles.coach; }
  function render() {
    const zone = document.getElementById('view-help');
    if (!zone) return;
    const g = guides[langue], role = currentRole();
    const allowed = g.chapters.filter(ch => ch.roles.includes('all') || ch.roles.includes(role));
    zone.innerHTML = '<section class="panel cp-help-head"><div class="cp-help-brand"><span class="cp-help-mark">🏀</span><div><h2>'+g.title+'</h2><p>'+g.subtitle+'</p><small>'+roleLabel(langue,role)+'</small></div></div><div class="cp-help-actions"><button class="ghost sm" id="cpHelpFR" type="button">🇫🇷 Français</button><button class="ghost sm" id="cpHelpAR" type="button">🇩🇿 العربية</button><button class="ghost sm" id="cpHelpEN" type="button">English</button><button class="primary sm" id="cpHelpPrint" type="button">🖨️ '+g.print+'</button></div></section>'+
      '<section class="panel"><p class="hint">'+g.intro+'</p><input id="cpHelpSearch" class="cp-help-search" type="search" placeholder="'+g.search+'" aria-label="'+g.search+'"><div class="cp-help-toc" id="cpHelpToc">'+allowed.map(ch=>'<button type="button" data-help-target="'+ch.id+'">'+ch.icon+' '+ch.title+'</button>').join('')+'</div></section>'+
      '<p id="cpHelpEmpty" class="hint" role="status" hidden>'+esc(({ar:'لا توجد نتائج مطابقة.',en:'No matching results.',fr:'Aucun résultat correspondant.'})[langue])+'</p><div class="cp-help-content" id="cpHelpContent">'+allowed.map(ch=>'<article class="panel cp-help-chapter" id="cp-help-'+ch.id+'"><h3>'+ch.icon+' '+ch.title+'</h3>'+ch.items.map(it=>'<section><h4>'+esc(it[0])+'</h4><p>'+esc(it[1])+'</p></section>').join('')+'</article>').join('')+'</div>';
    zone.setAttribute('lang',langue);
    zone.setAttribute('dir',langue==='ar'?'rtl':'ltr');
    document.getElementById('cpHelpFR').onclick=()=>{langue='fr';render();};
    document.getElementById('cpHelpAR').onclick=()=>{langue='ar';render();};
    const englishButton = document.getElementById('cpHelpEN');
    if (englishButton) englishButton.onclick=()=>{langue='en';render();};
    document.getElementById('cpHelpPrint').onclick=()=>{document.body.classList.add('cp-help-print');try{window.print();}finally{document.body.classList.remove('cp-help-print');}};
    zone.querySelectorAll('[data-help-target]').forEach(b=>b.onclick=()=>document.getElementById('cp-help-'+b.dataset.helpTarget)?.scrollIntoView({behavior:'smooth',block:'start'}));
    const normalize = value => value.normalize('NFD').replace(/\p{M}/gu,'').toLocaleLowerCase();
    document.getElementById('cpHelpSearch').oninput=e=>{
      const q=normalize(e.target.value.trim());
      zone.querySelectorAll('.cp-help-chapter').forEach(ch=>{ch.style.display=normalize(ch.textContent).includes(q)?'':'none';});
      zone.querySelectorAll('[data-help-target]').forEach(b=>{const ch=document.getElementById('cp-help-'+b.dataset.helpTarget);b.style.display=ch&&ch.style.display!=='none'?'':'none';});
      document.getElementById('cpHelpEmpty').hidden=Array.from(zone.querySelectorAll('.cp-help-chapter')).some(ch=>ch.style.display!=='none');
    };
  }
  document.addEventListener?.('coachpro:language', event => {
    if (!guides[event.detail]) return;
    langue = event.detail;
    if (document.getElementById('view-help')?.classList.contains('active')) render();
  });
  window.renderCoachProHelp = render;
  function install() {
    if (document.getElementById('view-help')) return;
    const content = document.querySelector('.content');
    if (!content) return;
    const section=document.createElement('section');
    section.id='view-help'; section.className='view';
    content.appendChild(section);
    const style=document.createElement('style');
    style.textContent='.cp-help-head{display:flex;justify-content:space-between;gap:18px;align-items:center;flex-wrap:wrap}.cp-help-brand{display:flex;gap:13px;align-items:center;min-width:240px}.cp-help-mark{display:grid;place-items:center;width:54px;height:54px;border-radius:14px;background:#f27b21;font-size:28px}.cp-help-brand h2{margin:0 0 4px;font-size:19px}.cp-help-brand p{margin:0 0 5px;color:var(--muted);font-size:13px}.cp-help-brand small{color:var(--orange2)}.cp-help-actions{display:flex;gap:7px;flex-wrap:wrap}.cp-help-search{width:100%;max-width:560px;margin:8px 0 14px}.cp-help-toc{display:flex;gap:7px;flex-wrap:wrap}.cp-help-toc button{background:var(--panel2);border:1px solid var(--line);color:var(--txt);text-align:start}.cp-help-chapter{scroll-margin-top:90px}.cp-help-chapter h3{margin:0 0 12px;font-size:16px;color:var(--orange2)}.cp-help-chapter section{border-top:1px solid var(--line);padding:10px 0}.cp-help-chapter h4{margin:0 0 4px;font-size:13.5px}.cp-help-chapter p{margin:0;color:#c6cfda;font-size:13px;line-height:1.65}.cp-help-head [dir=rtl],#view-help[dir=rtl]{text-align:right}#view-help[dir=rtl] .cp-help-brand{flex-direction:row-reverse}#view-help[dir=rtl] .cp-help-actions{direction:rtl}@media print{body.cp-help-print *{visibility:hidden!important}body.cp-help-print #view-help,body.cp-help-print #view-help *{visibility:visible!important}body.cp-help-print #view-help{display:block!important;position:absolute;inset:0;width:100%;background:white;color:#111;padding:0}body.cp-help-print #view-help .cp-help-actions,body.cp-help-print #view-help .cp-help-search,body.cp-help-print #view-help .cp-help-toc{display:none!important}body.cp-help-print #view-help .panel{background:white!important;color:#111!important;border:1px solid #ddd!important}body.cp-help-print #view-help .cp-help-chapter section{break-inside:avoid}body.cp-help-print #view-help p,body.cp-help-print #view-help h2,body.cp-help-print #view-help h3,body.cp-help-print #view-help h4{color:#111!important}body.cp-help-print #view-help .cp-help-chapter p{color:#333!important}}';
    document.head.appendChild(style);
  }
  if (document.readyState==='loading') document.addEventListener('DOMContentLoaded',install,{once:true}); else install();
})();

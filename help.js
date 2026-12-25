/* CoachPro — Centre d'aide bilingue, filtré selon le rôle connecté.
   Ce module ne lit ni n'écrit aucune donnée sportive ou Supabase. */
(function () {
  'use strict';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let langue = 'fr';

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
          ['Se connecter','Ouvrez CoachPro, saisissez votre adresse e-mail et votre mot de passe, puis sélectionnez « Se connecter ». Vous pouvez utiliser « Continuer avec Google » si cette option est activée pour votre compte.'],
          ['Première connexion','Un compte utilisateur doit être créé puis associé par un administrateur à un rôle, un club, une équipe et, si nécessaire, une fiche joueur. Créer un compte ne crée pas automatiquement une fiche sportive.'],
          ['Mot de passe oublié','Utilisez le lien de récupération proposé sur l’écran de connexion. Ne communiquez jamais votre mot de passe.'],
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
          ['Créer une séance','Ouvrez « Planning » ou « Présences » selon le parcours disponible, ajoutez la séance et renseignez la date, l’heure, la durée et le lieu.'],
          ['Faire le pointage','Ouvrez la feuille de la séance et sélectionnez pour chaque joueur le statut correspondant : présent, retard, blessé, excusé, injustifié ou autre statut proposé dans l’application.'],
          ['Justificatif et commentaire','Ajoutez une observation et le justificatif lorsqu’un champ est disponible. Vérifiez le statut de chaque joueur avant d’enregistrer la feuille.'],
          ['Vérifier après enregistrement','Attendez le message de confirmation, puis actualisez ou rouvrez la séance. Le nombre de présences doit rester cohérent avec la feuille enregistrée. En cas d’écart, ne ressaisissez pas immédiatement : vérifiez d’abord l’historique.'],
          ['Taux de présence','Le taux est calculé à partir des présences effectives et du nombre de séances prises en compte. Formule de référence : (présences effectives ÷ séances prises en compte) × 100. Consultez le détail pour comprendre les statuts inclus.']
        ]},
        {id:'planning',icon:'📅',title:'5. Planning et calendrier',roles:['coach','manager','admin'],items:[
          ['Consulter le programme','Ouvrez « Planning » ou « Calendrier » pour consulter les entraînements, rencontres et événements visibles dans votre espace.'],
          ['Ajouter ou modifier','Renseignez le type d’événement, la date, l’heure, le lieu et les informations utiles. Enregistrez puis vérifiez que l’événement apparaît à la bonne date.'],
          ['Classement','Le classement dépend des rencontres et résultats saisis. Contrôlez les scores, les équipes et le barème de points configuré avant de diffuser le classement.']
        ]},
        {id:'matchs',icon:'🏀',title:'6. Matchs et feuille de marque',roles:['coach','manager','admin'],items:[
          ['Créer une rencontre','Ouvrez « Matchs & Marque », ajoutez la rencontre et renseignez l’adversaire, la compétition, la date, l’heure et le lieu.'],
          ['Saisir le résultat','Après le match, saisissez les points de chaque équipe et vérifiez le score final avant de valider.'],
          ['Feuille de match','Complétez les joueuses/joueurs convoqués et les informations de match proposées par la feuille. Vérifiez les numéros et les noms avant impression.']
        ]},
        {id:'stats',icon:'📈',title:'7. Statistiques et calculs',roles:['coach','manager','admin'],items:[
          ['Statistiques individuelles','Ouvrez « Statistiques » et sélectionnez le match ou le joueur. Saisissez les valeurs réellement observées : points, tirs, rebonds, passes, interceptions, contres, pertes de balle, fautes et temps de jeu selon les champs disponibles.'],
          ['Pourcentage de réussite','Pourcentage = (tirs réussis ÷ tirs tentés) × 100. Exemple : 6 tirs réussis sur 10 tentés donnent 60 %. Si le nombre de tirs tentés est zéro, le pourcentage n’est pas calculable.'],
          ['Lancers francs et tirs à trois points','Appliquez la même formule séparément à chaque catégorie : réussites ÷ tentatives × 100. Vérifiez que les tentatives sont bien renseignées.'],
          ['Vérifier les données','Une statistique manquante ou erronée fausse les moyennes et les bilans. Corrigez la saisie à la source puis contrôlez le total du match.']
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
          ['Pour l’entraîneur','Consultez les propositions, validez-les ou demandez une modification, puis ajoutez des observations et suivez les progrès.'],
          ['Mesurer un objectif','Utilisez une valeur de départ, une cible et des mises à jour datées. La progression dépend des valeurs renseignées et du sens de l’objectif.']
        ]},
        {id:'medical',icon:'🩺',title:'13. Suivi médical',roles:['coach','admin','player'],items:[
          ['Consulter','Ouvrez le suivi médical uniquement si votre compte dispose de l’autorisation nécessaire. Un joueur ne doit consulter que ses propres informations.'],
          ['Ajouter ou mettre à jour','Les personnes autorisées renseignent les informations utiles et vérifient la date, les observations et les recommandations. Ne remplacez jamais l’avis d’un professionnel de santé par une note de suivi sportif.'],
          ['Confidentialité','Les informations médicales sont sensibles. Ne les exportez ni ne les partagez avec des personnes non autorisées.']
        ]},
        {id:'rapports',icon:'📄',title:'14. Rapports et PDF',roles:['coach','manager','admin'],items:[
          ['Générer un rapport','Ouvrez « Rapports PDF », sélectionnez le rapport et la période ou le joueur, puis vérifiez les informations affichées.'],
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
          ['نسيت كلمة المرور','استعمل رابط استرجاع كلمة المرور في صفحة الدخول. لا تشارك كلمة المرور مع أي شخص.'],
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
          ['إنشاء حصة','افتح «البرنامج» أو «الحضور» حسب المسار المتاح، أضف الحصة وحدد التاريخ والوقت والمدة والمكان.'],
          ['تسجيل الحضور','افتح قائمة الحصة وحدد حالة كل لاعب: حاضر، متأخر، مصاب، غائب بعذر، غائب دون عذر أو أي حالة أخرى متاحة في التطبيق.'],
          ['التبرير والملاحظة','أضف ملاحظة أو وثيقة تبرير عندما تكون الخانة متاحة. راجع حالات جميع اللاعبين قبل حفظ القائمة.'],
          ['التحقق بعد الحفظ','انتظر رسالة تأكيد الحفظ ثم أعد فتح الحصة. يجب أن يبقى عدد الحاضرين مطابقاً للقائمة المحفوظة. عند وجود اختلاف، تحقق من السجل قبل إعادة التسجيل.'],
          ['نسبة الحضور','تحسب النسبة انطلاقاً من الحضور الفعلي وعدد الحصص المعتمدة. الصيغة: (عدد مرات الحضور الفعلي ÷ عدد الحصص المعتمدة) × 100. راجع التفاصيل لمعرفة الحالات التي تدخل في الحساب.']
        ]},
        {id:'planning',icon:'📅',title:'5. البرنامج والرزنامة',roles:['coach','manager','admin'],items:[
          ['عرض البرنامج','افتح «البرنامج» أو «الرزنامة» لمشاهدة التدريبات والمباريات والأحداث المتاحة في حسابك.'],
          ['إضافة أو تعديل حدث','حدد نوع الحدث والتاريخ والوقت والمكان والمعلومات اللازمة. احفظ ثم تحقق من ظهوره في اليوم الصحيح.'],
          ['الترتيب','يعتمد الترتيب على المباريات والنتائج المسجلة. تحقق من النقاط والفرق وسلم التنقيط المعتمد قبل نشر الترتيب.']
        ]},
        {id:'matchs',icon:'🏀',title:'6. المباريات وورقة التسجيل',roles:['coach','manager','admin'],items:[
          ['إضافة مباراة','افتح «المباريات والتسجيل»، أضف مباراة وأدخل المنافس والمنافسة والتاريخ والوقت والمكان.'],
          ['إدخال النتيجة','بعد المباراة، أدخل نقاط الفريقين وتحقق من النتيجة النهائية قبل التأكيد.'],
          ['ورقة المباراة','أكمل قائمة اللاعبين المستدعين ومعلومات المباراة المتاحة. تحقق من الأسماء والأرقام قبل الطباعة.']
        ]},
        {id:'stats',icon:'📈',title:'7. الإحصائيات والحسابات',roles:['coach','manager','admin'],items:[
          ['الإحصائيات الفردية','افتح «الإحصائيات» واختر المباراة أو اللاعب. أدخل القيم الصحيحة مثل النقاط والتسديدات والمتابعات والتمريرات والافتكاكات والصدات والكرات الضائعة والأخطاء ووقت اللعب حسب الخانات المتاحة.'],
          ['نسبة نجاح التسديد','النسبة = (عدد التسديدات الناجحة ÷ عدد التسديدات المحاولة) × 100. مثال: 6 تسديدات ناجحة من أصل 10 تعطي 60%. إذا كان عدد المحاولات صفراً فلا يمكن حساب النسبة.'],
          ['الرميات الحرة والثلاثيات','استعمل نفس الصيغة لكل نوع على حدة: الناجحة ÷ المحاولات × 100. تحقق من إدخال عدد المحاولات.'],
          ['مراجعة البيانات','أي إحصائية ناقصة أو خاطئة تؤثر على المعدلات والتقارير. صحح المعلومة في مصدرها ثم راجع مجموع المباراة.']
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
          ['بالنسبة للمدرب','راجع الاقتراحات، وافق عليها أو اطلب تعديلها، ثم أضف الملاحظات وتابع التقدم.'],
          ['قياس الهدف','استعمل قيمة البداية والهدف والتحديثات المؤرخة. يعتمد التقدم على القيم المدخلة واتجاه الهدف.']
        ]},
        {id:'medical',icon:'🩺',title:'13. المتابعة الطبية',roles:['coach','admin','player'],items:[
          ['الاطلاع','افتح المتابعة الطبية فقط إذا كان حسابك يملك الصلاحية اللازمة. لا يجوز للاعب الاطلاع إلا على معلوماته الطبية الخاصة.'],
          ['الإضافة أو التحديث','يقوم الأشخاص المخولون بإدخال المعلومات الضرورية والتحقق من التاريخ والملاحظات والتوصيات. لا تعوض الملاحظة الرياضية رأي الطبيب أو المختص الصحي.'],
          ['السرية','المعلومات الطبية حساسة. لا تصدرها ولا تشاركها مع أشخاص غير مخولين.']
        ]},
        {id:'rapports',icon:'📄',title:'14. التقارير وملفات PDF',roles:['coach','manager','admin'],items:[
          ['إنشاء تقرير','افتح «تقارير PDF»، اختر التقرير والفترة أو اللاعب، ثم راجع المعلومات المعروضة.'],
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
    zone.innerHTML = '<section class="panel cp-help-head"><div class="cp-help-brand"><span class="cp-help-mark">🏀</span><div><h2>'+g.title+'</h2><p>'+g.subtitle+'</p><small>'+roleLabel(langue,role)+'</small></div></div><div class="cp-help-actions"><button class="ghost sm" id="cpHelpFR" type="button">🇫🇷 Français</button><button class="ghost sm" id="cpHelpAR" type="button">🇩🇿 العربية</button><button class="primary sm" id="cpHelpPrint" type="button">🖨️ '+g.print+'</button></div></section>'+
      '<section class="panel"><p class="hint">'+g.intro+'</p><input id="cpHelpSearch" class="cp-help-search" type="search" placeholder="'+g.search+'" aria-label="'+g.search+'"><div class="cp-help-toc" id="cpHelpToc">'+allowed.map(ch=>'<button type="button" data-help-target="'+ch.id+'">'+ch.icon+' '+ch.title+'</button>').join('')+'</div></section>'+
      '<div class="cp-help-content" id="cpHelpContent">'+allowed.map(ch=>'<article class="panel cp-help-chapter" id="cp-help-'+ch.id+'"><h3>'+ch.icon+' '+ch.title+'</h3>'+ch.items.map(it=>'<section><h4>'+esc(it[0])+'</h4><p>'+esc(it[1])+'</p></section>').join('')+'</article>').join('')+'</div>';
    zone.setAttribute('lang',langue);
    zone.setAttribute('dir',langue==='ar'?'rtl':'ltr');
    document.getElementById('cpHelpFR').onclick=()=>{langue='fr';render();};
    document.getElementById('cpHelpAR').onclick=()=>{langue='ar';render();};
    document.getElementById('cpHelpPrint').onclick=()=>window.print();
    zone.querySelectorAll('[data-help-target]').forEach(b=>b.onclick=()=>document.getElementById('cp-help-'+b.dataset.helpTarget)?.scrollIntoView({behavior:'smooth',block:'start'}));
    document.getElementById('cpHelpSearch').oninput=e=>{
      const q=e.target.value.trim().toLocaleLowerCase();
      zone.querySelectorAll('.cp-help-chapter').forEach(ch=>{ch.style.display=ch.textContent.toLocaleLowerCase().includes(q)?'':'none';});
      zone.querySelectorAll('[data-help-target]').forEach(b=>{const ch=document.getElementById('cp-help-'+b.dataset.helpTarget);b.style.display=ch&&ch.style.display!=='none'?'':'none';});
    };
  }
  window.renderCoachProHelp = render;
  function install() {
    if (document.getElementById('view-help')) return;
    const content = document.querySelector('.content');
    if (!content) return;
    const section=document.createElement('section');
    section.id='view-help'; section.className='view';
    content.appendChild(section);
    const style=document.createElement('style');
    style.textContent='.cp-help-head{display:flex;justify-content:space-between;gap:18px;align-items:center;flex-wrap:wrap}.cp-help-brand{display:flex;gap:13px;align-items:center;min-width:240px}.cp-help-mark{display:grid;place-items:center;width:54px;height:54px;border-radius:14px;background:#f27b21;font-size:28px}.cp-help-brand h2{margin:0 0 4px;font-size:19px}.cp-help-brand p{margin:0 0 5px;color:var(--muted);font-size:13px}.cp-help-brand small{color:var(--orange2)}.cp-help-actions{display:flex;gap:7px;flex-wrap:wrap}.cp-help-search{width:100%;max-width:560px;margin:8px 0 14px}.cp-help-toc{display:flex;gap:7px;flex-wrap:wrap}.cp-help-toc button{background:var(--panel2);border:1px solid var(--line);color:var(--txt);text-align:start}.cp-help-chapter{scroll-margin-top:90px}.cp-help-chapter h3{margin:0 0 12px;font-size:16px;color:var(--orange2)}.cp-help-chapter section{border-top:1px solid var(--line);padding:10px 0}.cp-help-chapter h4{margin:0 0 4px;font-size:13.5px}.cp-help-chapter p{margin:0;color:#c6cfda;font-size:13px;line-height:1.65}.cp-help-head [dir=rtl],#view-help[dir=rtl]{text-align:right}#view-help[dir=rtl] .cp-help-brand{flex-direction:row-reverse}#view-help[dir=rtl] .cp-help-actions{direction:rtl}@media print{body *{visibility:hidden!important}#view-help,#view-help *{visibility:visible!important}#view-help{display:block!important;position:absolute;inset:0;width:100%;background:white;color:#111;padding:0}#view-help .cp-help-actions,#view-help .cp-help-search,#view-help .cp-help-toc{display:none!important}#view-help .panel{background:white!important;color:#111!important;border:1px solid #ddd!important;break-inside:avoid}#view-help p,#view-help h2,#view-help h3,#view-help h4{color:#111!important}#view-help .cp-help-chapter p{color:#333!important}}';
    document.head.appendChild(style);
  }
  if (document.readyState==='loading') document.addEventListener('DOMContentLoaded',install,{once:true}); else install();
})();
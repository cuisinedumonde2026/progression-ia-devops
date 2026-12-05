export type TrackId = 'ia' | 'devops'

export interface Item {
  id: string
  title: string
  url?: string
}

export interface Phase {
  id: string
  title: string
  weeks: number
  goal: string
  items: Item[]
  project: { key: string; title: string; description: string }
  certification?: string
}

export interface TrackContent {
  id: TrackId
  title: string
  job: string
  phases: Phase[]
}

export interface CertificationInfo {
  code: string
  name: string
  track: TrackId
  url: string
}

export const CERTIFICATIONS: CertificationInfo[] = [
  { code: 'lfcs', name: 'Linux Foundation Certified Sysadmin', track: 'devops', url: 'https://training.linuxfoundation.org/certification/linux-foundation-certified-sysadmin-lfcs/' },
  { code: 'aws-ccp', name: 'AWS Certified Cloud Practitioner', track: 'devops', url: 'https://aws.amazon.com/certification/certified-cloud-practitioner/' },
  { code: 'tf-associate', name: 'HashiCorp Terraform Associate', track: 'devops', url: 'https://developer.hashicorp.com/certifications/infrastructure-automation' },
  { code: 'cka', name: 'Certified Kubernetes Administrator', track: 'devops', url: 'https://training.linuxfoundation.org/certification/certified-kubernetes-administrator-cka/' },
  { code: 'ai-900', name: 'Microsoft Azure AI Fundamentals', track: 'ia', url: 'https://learn.microsoft.com/fr-fr/credentials/certifications/azure-ai-fundamentals/' },
  { code: 'aws-mla', name: 'AWS Certified Machine Learning Engineer – Associate', track: 'ia', url: 'https://aws.amazon.com/certification/certified-machine-learning-engineer-associate/' },
]

export const TRACKS: TrackContent[] = [
  {
    id: 'ia',
    title: 'Intelligence artificielle',
    job: 'Ingénieur·e IA / ML junior',
    phases: [
      {
        id: 'ia-1',
        title: 'Programmer en Python',
        weeks: 4,
        goal: 'Écrire de petits programmes Python sans aide.',
        items: [
          { id: 'ia-1-install', title: 'Installer Python, VS Code et créer un environnement virtuel (venv)', url: 'https://docs.python.org/fr/3/tutorial/venv.html' },
          { id: 'ia-1-bases', title: 'Variables, types, conditions et boucles', url: 'https://docs.python.org/fr/3/tutorial/introduction.html' },
          { id: 'ia-1-fonctions', title: 'Fonctions, listes, dictionnaires', url: 'https://docs.python.org/fr/3/tutorial/datastructures.html' },
          { id: 'ia-1-fichiers', title: 'Lire et écrire des fichiers (texte, CSV, JSON)', url: 'https://docs.python.org/fr/3/tutorial/inputoutput.html' },
          { id: 'ia-1-classes', title: 'Classes et modules', url: 'https://docs.python.org/fr/3/tutorial/classes.html' },
          { id: 'ia-1-exercices', title: 'Faire 30 exercices (freeCodeCamp ou Exercism)', url: 'https://exercism.org/tracks/python' },
        ],
        project: { key: 'ia-1-projet', title: 'Gestionnaire de dépenses en ligne de commande', description: 'Script Python qui lit un CSV de dépenses, calcule des totaux par catégorie et exporte un rapport JSON. Publié sur GitHub avec un README.' },
      },
      {
        id: 'ia-2',
        title: 'Maths et données',
        weeks: 4,
        goal: 'Manipuler et visualiser un jeu de données réel.',
        items: [
          { id: 'ia-2-algebre', title: 'Vecteurs et matrices (intuition)', url: 'https://www.3blue1brown.com/topics/linear-algebra' },
          { id: 'ia-2-stats', title: 'Moyenne, écart-type, probabilités de base', url: 'https://fr.khanacademy.org/math/statistics-probability' },
          { id: 'ia-2-numpy', title: 'NumPy : tableaux et calcul vectorisé', url: 'https://numpy.org/doc/stable/user/absolute_beginners.html' },
          { id: 'ia-2-pandas', title: 'pandas : charger, nettoyer, grouper des données', url: 'https://www.kaggle.com/learn/pandas' },
          { id: 'ia-2-visu', title: 'Graphiques avec Matplotlib / Seaborn', url: 'https://www.kaggle.com/learn/data-visualization' },
          { id: 'ia-2-jupyter', title: 'Travailler dans un notebook Jupyter', url: 'https://jupyter.org/try' },
        ],
        project: { key: 'ia-2-projet', title: 'Analyse exploratoire d’un jeu de données', description: 'Notebook qui analyse un dataset Kaggle (ex. prix de l’immobilier) : nettoyage, statistiques, 5 graphiques commentés.' },
      },
      {
        id: 'ia-3',
        title: 'Machine learning classique',
        weeks: 5,
        goal: 'Entraîner, évaluer et comparer des modèles.',
        certification: 'ai-900',
        items: [
          { id: 'ia-3-concepts', title: 'Apprentissage supervisé / non supervisé, sur-apprentissage', url: 'https://developers.google.com/machine-learning/crash-course' },
          { id: 'ia-3-regression', title: 'Régression linéaire et logistique', url: 'https://scikit-learn.org/stable/supervised_learning.html' },
          { id: 'ia-3-arbres', title: 'Arbres de décision, forêts aléatoires, gradient boosting', url: 'https://www.kaggle.com/learn/intro-to-machine-learning' },
          { id: 'ia-3-evaluation', title: 'Validation croisée, métriques (précision, rappel, F1)', url: 'https://scikit-learn.org/stable/modules/model_evaluation.html' },
          { id: 'ia-3-pipeline', title: 'Pipelines scikit-learn et préparation des variables', url: 'https://www.kaggle.com/learn/intermediate-machine-learning' },
          { id: 'ia-3-ai900', title: 'Parcours Microsoft Learn AI-900 + examen blanc', url: 'https://learn.microsoft.com/fr-fr/credentials/certifications/azure-ai-fundamentals/' },
        ],
        project: { key: 'ia-3-projet', title: 'Prédiction avec scikit-learn', description: 'Modèle qui prédit une variable (ex. churn client), comparaison de 3 algorithmes, rapport des métriques. Participation à une compétition Kaggle débutant.' },
      },
      {
        id: 'ia-4',
        title: 'Deep learning',
        weeks: 5,
        goal: 'Construire et entraîner des réseaux de neurones.',
        items: [
          { id: 'ia-4-neurones', title: 'Neurones, descente de gradient, rétropropagation', url: 'https://www.3blue1brown.com/topics/neural-networks' },
          { id: 'ia-4-pytorch', title: 'Bases de PyTorch (tenseurs, modèles, boucle d’entraînement)', url: 'https://pytorch.org/tutorials/beginner/basics/intro.html' },
          { id: 'ia-4-cnn', title: 'Réseaux convolutifs pour les images', url: 'https://course.fast.ai/' },
          { id: 'ia-4-transfer', title: 'Transfer learning sur un modèle pré-entraîné', url: 'https://pytorch.org/tutorials/beginner/transfer_learning_tutorial.html' },
          { id: 'ia-4-gpu', title: 'Entraîner sur GPU gratuit (Colab ou Kaggle)', url: 'https://www.kaggle.com/docs/notebooks' },
        ],
        project: { key: 'ia-4-projet', title: 'Classifieur d’images', description: 'Modèle PyTorch qui reconnaît des catégories d’images (transfer learning), avec démo web Gradio publiée sur Hugging Face Spaces.' },
      },
      {
        id: 'ia-5',
        title: 'LLM et IA générative',
        weeks: 4,
        goal: 'Construire une application qui utilise un LLM.',
        items: [
          { id: 'ia-5-nlp', title: 'Tokens, embeddings, transformers', url: 'https://huggingface.co/learn/llm-course' },
          { id: 'ia-5-api', title: 'Appeler une API de LLM et écrire de bons prompts', url: 'https://www.promptingguide.ai/fr' },
          { id: 'ia-5-rag', title: 'RAG : recherche vectorielle + génération', url: 'https://huggingface.co/learn/cookbook' },
          { id: 'ia-5-finetune', title: 'Fine-tuning léger (LoRA) d’un petit modèle', url: 'https://huggingface.co/docs/peft' },
          { id: 'ia-5-eval', title: 'Évaluer et sécuriser une application LLM', url: 'https://owasp.org/www-project-top-10-for-large-language-model-applications/' },
        ],
        project: { key: 'ia-5-projet', title: 'Assistant RAG sur des documents', description: 'API Python (FastAPI) qui répond à des questions sur un ensemble de PDF avec citations des sources.' },
      },
      {
        id: 'ia-6',
        title: 'MLOps et mise en production',
        weeks: 4,
        goal: 'Déployer et surveiller un modèle comme en entreprise.',
        certification: 'aws-mla',
        items: [
          { id: 'ia-6-fastapi', title: 'Servir un modèle avec FastAPI', url: 'https://fastapi.tiangolo.com/fr/' },
          { id: 'ia-6-docker', title: 'Conteneuriser le modèle (lien avec la voie DevOps)', url: 'https://docs.docker.com/get-started/' },
          { id: 'ia-6-mlflow', title: 'Suivi d’expériences et registre de modèles avec MLflow', url: 'https://mlflow.org/docs/latest/' },
          { id: 'ia-6-ci', title: 'CI pour un projet ML (tests, entraînement reproductible)', url: 'https://docs.github.com/fr/actions' },
          { id: 'ia-6-sagemaker', title: 'Bases d’AWS SageMaker', url: 'https://docs.aws.amazon.com/sagemaker/latest/dg/gs.html' },
          { id: 'ia-6-mla', title: 'Préparer AWS ML Engineer Associate + examen blanc', url: 'https://aws.amazon.com/certification/certified-machine-learning-engineer-associate/' },
        ],
        project: { key: 'ia-6-projet', title: 'Modèle en production de bout en bout', description: 'Le modèle du projet 3 ou 4 servi par une API Docker, déployé par CI/CD, suivi avec MLflow et une page de monitoring.' },
      },
    ],
  },
  {
    id: 'devops',
    title: 'DevOps',
    job: 'Ingénieur·e DevOps / Cloud junior',
    phases: [
      {
        id: 'devops-1',
        title: 'Linux et ligne de commande',
        weeks: 4,
        goal: 'Être à l’aise dans un terminal Linux.',
        items: [
          { id: 'devops-1-install', title: 'Installer Linux (WSL ou machine virtuelle Ubuntu)', url: 'https://learn.microsoft.com/fr-fr/windows/wsl/install' },
          { id: 'devops-1-fichiers', title: 'Fichiers, dossiers, droits et utilisateurs', url: 'https://linuxjourney.com/' },
          { id: 'devops-1-commandes', title: 'Commandes essentielles (grep, find, pipes, redirections)', url: 'https://overthewire.org/wargames/bandit/' },
          { id: 'devops-1-processus', title: 'Processus, services systemd, logs', url: 'https://linuxjourney.com/lesson/monitor-processes-ps-command' },
          { id: 'devops-1-paquets', title: 'Paquets (apt) et SSH', url: 'https://ubuntu.com/server/docs' },
          { id: 'devops-1-bandit', title: 'Terminer les niveaux 0 à 15 de Bandit', url: 'https://overthewire.org/wargames/bandit/' },
        ],
        project: { key: 'devops-1-projet', title: 'Serveur personnel configuré', description: 'Une VM Ubuntu configurée à la main : utilisateur non-root, SSH par clé, pare-feu, Nginx qui sert une page. Procédure écrite dans un README.' },
      },
      {
        id: 'devops-2',
        title: 'Git, réseau et scripts',
        weeks: 4,
        goal: 'Automatiser des tâches et collaborer avec Git.',
        certification: 'lfcs',
        items: [
          { id: 'devops-2-git', title: 'Git : commit, branches, merge, rebase', url: 'https://git-scm.com/book/fr/v2' },
          { id: 'devops-2-github', title: 'GitHub : pull requests et revues', url: 'https://docs.github.com/fr/get-started' },
          { id: 'devops-2-reseau', title: 'Réseau : IP, DNS, ports, HTTP, TLS', url: 'https://roadmap.sh/guides/what-is-internet' },
          { id: 'devops-2-bash', title: 'Scripts Bash (variables, boucles, cron)', url: 'https://www.shellscript.sh/' },
          { id: 'devops-2-python', title: 'Scripts Python pour l’automatisation (lien voie IA)', url: 'https://automatetheboringstuff.com/' },
          { id: 'devops-2-lfcs', title: 'Préparer LFCS + examen blanc', url: 'https://training.linuxfoundation.org/certification/linux-foundation-certified-sysadmin-lfcs/' },
        ],
        project: { key: 'devops-2-projet', title: 'Script de sauvegarde automatique', description: 'Script Bash lancé par cron qui sauvegarde une base et des fichiers, garde les 7 dernières copies et envoie un rapport.' },
      },
      {
        id: 'devops-3',
        title: 'Conteneurs Docker',
        weeks: 4,
        goal: 'Conteneuriser une application complète.',
        items: [
          { id: 'devops-3-concepts', title: 'Images, conteneurs, volumes, réseaux', url: 'https://docs.docker.com/get-started/' },
          { id: 'devops-3-dockerfile', title: 'Écrire un Dockerfile multi-étapes', url: 'https://docs.docker.com/build/building/multi-stage/' },
          { id: 'devops-3-compose', title: 'Docker Compose : application + base de données', url: 'https://docs.docker.com/compose/gettingstarted/' },
          { id: 'devops-3-nginx', title: 'Reverse proxy Nginx et HTTPS (Let’s Encrypt)', url: 'https://nginx.org/en/docs/beginners_guide.html' },
          { id: 'devops-3-securite', title: 'Bonnes pratiques : images légères, utilisateur non-root, secrets', url: 'https://docs.docker.com/build/building/best-practices/' },
        ],
        project: { key: 'devops-3-projet', title: 'Cette application en Docker', description: 'Conteneuriser Progression IA & DevOps (API + site + PostgreSQL) avec Docker Compose sur ton serveur.' },
      },
      {
        id: 'devops-4',
        title: 'CI/CD et cloud AWS',
        weeks: 5,
        goal: 'Déployer automatiquement dans le cloud.',
        certification: 'aws-ccp',
        items: [
          { id: 'devops-4-ci', title: 'GitHub Actions : tests et build à chaque PR', url: 'https://docs.github.com/fr/actions' },
          { id: 'devops-4-cd', title: 'Déploiement continu (registry d’images, déploiement SSH)', url: 'https://docs.github.com/fr/actions/use-cases-and-examples/publishing-packages/publishing-docker-images' },
          { id: 'devops-4-aws', title: 'AWS : IAM, EC2, S3, VPC, facturation', url: 'https://aws.amazon.com/fr/getting-started/' },
          { id: 'devops-4-budget', title: 'Mettre une alerte de budget AWS (éviter les surprises)', url: 'https://docs.aws.amazon.com/cost-management/latest/userguide/budgets-create.html' },
          { id: 'devops-4-ccp', title: 'Préparer AWS Cloud Practitioner + examen blanc', url: 'https://aws.amazon.com/certification/certified-cloud-practitioner/' },
        ],
        project: { key: 'devops-4-projet', title: 'Pipeline CI/CD de cette application', description: 'Chaque merge sur main teste, construit les images et déploie automatiquement Progression IA & DevOps.' },
      },
      {
        id: 'devops-5',
        title: 'Infrastructure as Code',
        weeks: 4,
        goal: 'Créer et configurer l’infrastructure par du code.',
        certification: 'tf-associate',
        items: [
          { id: 'devops-5-terraform', title: 'Terraform : providers, ressources, variables, state', url: 'https://developer.hashicorp.com/terraform/tutorials/aws-get-started' },
          { id: 'devops-5-modules', title: 'Modules Terraform et state distant', url: 'https://developer.hashicorp.com/terraform/tutorials/modules' },
          { id: 'devops-5-ansible', title: 'Ansible : inventaire, playbooks, rôles', url: 'https://docs.ansible.com/ansible/latest/getting_started/index.html' },
          { id: 'devops-5-secrets', title: 'Gérer les secrets (variables chiffrées, Vault)', url: 'https://developer.hashicorp.com/vault/tutorials/get-started' },
          { id: 'devops-5-tfa', title: 'Préparer Terraform Associate + examen blanc', url: 'https://developer.hashicorp.com/certifications/infrastructure-automation' },
        ],
        project: { key: 'devops-5-projet', title: 'Infrastructure AWS en Terraform', description: 'VPC, serveur EC2 et base créés par Terraform, configurés par Ansible, détruits et recréés en une commande.' },
      },
      {
        id: 'devops-6',
        title: 'Kubernetes et observabilité',
        weeks: 6,
        goal: 'Exploiter des applications sur Kubernetes.',
        certification: 'cka',
        items: [
          { id: 'devops-6-bases', title: 'Pods, Deployments, Services', url: 'https://kubernetes.io/fr/docs/tutorials/kubernetes-basics/' },
          { id: 'devops-6-local', title: 'Cluster local avec kind ou minikube', url: 'https://kind.sigs.k8s.io/docs/user/quick-start/' },
          { id: 'devops-6-config', title: 'ConfigMaps, Secrets, Ingress, volumes', url: 'https://kubernetes.io/docs/concepts/' },
          { id: 'devops-6-helm', title: 'Helm', url: 'https://helm.sh/docs/intro/quickstart/' },
          { id: 'devops-6-monitoring', title: 'Monitoring avec Prometheus et Grafana', url: 'https://prometheus.io/docs/introduction/overview/' },
          { id: 'devops-6-cka', title: 'Préparer CKA (killer.sh) + examen blanc', url: 'https://training.linuxfoundation.org/certification/certified-kubernetes-administrator-cka/' },
        ],
        project: { key: 'devops-6-projet', title: 'Cette application sur Kubernetes', description: 'Déployer Progression IA & DevOps sur un cluster avec Helm, Ingress HTTPS et tableau de bord Grafana.' },
      },
    ],
  },
]

export const ALL_ITEMS = TRACKS.flatMap((t) => t.phases.flatMap((p) => p.items.map((item) => ({ ...item, track: t.id, phase: p }))))

export const certificationInfo = (code: string) => CERTIFICATIONS.find((c) => c.code === code)

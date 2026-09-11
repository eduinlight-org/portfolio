import { bold, mono, type Project, txt } from "~/content/types";

export const lightchat: Project = {
	slug: "lightchat",
	name: "lightchat",
	kicker: "Producto personal · construido por un equipo de agentes de IA",
	headline: ["Se abre como issue", "la entregan agentes"],
	lead: "LightChat es una app de chat local-first — una única base de código Rust para web, escritorio y móvil. Lo que la distingue es cómo se construye: seis agentes de IA con roles acotados se coordinan mediante etiquetas de GitHub, y una issue escrita con palabras normales avanza sola hasta una pull request revisada, un entorno de preview propio en vivo, una pasada de QA con Playwright y un vídeo grabado. Una persona hace tres cosas: abre la issue, aprueba que empiece el trabajo y hace el merge.",
	sublead:
		"La ingeniería aquí es el propio sistema de entrega — el harness de agentes y sus salvaguardas, un entorno de preview por pull request sobre k3s y un pipeline GitOps en el que un merge mueve staging y solo el tag de una persona mueve producción.",
	link: {
		label: "lightchat.eduindev.com",
		href: "https://lightchat.eduindev.com",
	},

	hero: {
		placeholder: "Añade una captura de LightChat",
		src: "/work/lightchat-hero.webp",
		alt: "Página de inicio de LightChat con la app de chat abierta en escritorio",
		ratio: "16 / 9",
	},

	sheet: {
		title: "LightChat — harness y workspace",
		badges: ["k3s · ArgoCD", "Hoja 01"],
		note: "Cifras a septiembre de 2026. 90 pull requests hasta la fecha, 51 de ellas abiertas por agentes, sobre 78 issues. ~76k líneas de Rust en 524 ficheros.",
		stats: [
			{ value: "6", label: "Roles de agente" },
			{ value: "11", label: "Estados de una issue" },
			{ value: "51", label: "Pull requests de agentes" },
			{ value: "17", label: "Workflows de GitHub Actions" },
			{ value: "56", label: "Registros de decisiones (ADR)" },
			{ value: "≤ 5", label: "Previews de PR en vivo" },
			{ value: "~76k", label: "Líneas de Rust" },
			{ value: "1.248", label: "Tests" },
		],
	},

	sections: [
		{
			index: 1,
			title: "El bucle de agentes",
			meta: "Una máquina de estados dirigida por etiquetas",
			kind: "rows",
			rows: [
				{
					label: "/new-issue",
					value:
						"La idea se registra tal cual se escribió — sin ordenarla, ampliarla ni investigarla. Interpretarla es trabajo del siguiente rol, y ocurre en público sobre la issue.",
				},
				{
					label: "status:triage",
					value: [
						bold("Product owner"),
						txt(
							" — busca duplicados, ancla la petición en el código con rutas de ficheros, pregunta solo lo que el código no responde, la clasifica como bug, tarea, deuda técnica o milestone y redacta criterios de aceptación Given/When/Then.",
						),
					],
				},
				{
					label: "status:ready",
					value: [
						bold("Una persona"),
						txt(
							" la aplica — la única barrera antes de que un agente empiece a gastar. Después el ",
						),
						bold("arquitecto"),
						txt(
							" decide si cambia el contrato de red y registra un ADR, o divide un milestone en issues hijas ordenadas.",
						),
					],
				},
				{
					label: "status:in-progress",
					value: [
						bold("Desarrollador full-stack"),
						txt(" — continúa la rama si ya existe o, si no, abre "),
						mono("agent/issue-<n>"),
						txt(" con una pull request que cierra la issue; luego ejecuta "),
						mono("cargo check"),
						txt(" y "),
						mono("cargo test"),
						txt(" e informa de lo que dijeron."),
					],
				},
				{
					label: "status:needs-review",
					value: [
						bold("Revisor"),
						txt(
							" — lee el diff buscando fidelidad a la issue (criterio a criterio, con referencias de línea), escalabilidad, patrones de código y arquitectura. Las objeciones lo devuelven al desarrollador.",
						),
					],
				},
				{
					label: "status:deploying",
					value: [
						txt(
							"La pull request se construye y se despliega en un namespace propio. El agente de ",
						),
						bold("devops"),
						txt(
							" solo se ejecuta si eso falla, para decidir si la causa está en la maquinaria o en el cambio.",
						),
					],
				},
				{
					label: "status:qa",
					value: [
						bold("QA"),
						txt(
							" — maneja la preview en vivo con Playwright como usuarios de prueba sembrados, con varios contextos de navegador a la vez, y adjunta los vídeos y el informe HTML a la pull request.",
						),
					],
				},
				{
					label: "status:solved",
					value:
						"Se menciona a la persona y ella hace el merge. Nada en el harness puede hacer merge — el bucle termina donde empieza el criterio de una persona.",
				},
				{
					label: "status:conflicted",
					value: [
						txt("Otro merge ha roto este. Un barrido en cada push a "),
						mono("main"),
						txt(" lo detecta, el desarrollador vuelve a fusionar "),
						mono("main"),
						txt(
							" y el cambio pasa otra vez por la preview y QA — porque la rama ya no es lo que QA probó.",
						),
					],
				},
				{
					label: "status:needs-human",
					value:
						"Estado absorbente. Un presupuesto agotado, un diff rechazado o un agente que pide ayuda terminan aquí, y toda la automatización se detiene.",
				},
			],
		},
		{
			index: 2,
			title: "Qué sostiene el bucle",
			meta: "Un workflow que reacciona a sus propias escrituras",
			kind: "bullets",
			items: [
				[
					bold("La issue guarda el estado"),
					txt(" — cada job termina aplicando la siguiente etiqueta "),
					mono("status:*"),
					txt(", y esa etiqueta arranca el siguiente job. Un único "),
					mono("agent-router.yml"),
					txt(
						" es el bucle entero; la pull request solo refleja las etiquetas de la issue y nunca se lee como fuente de verdad.",
					),
				],
				[
					bold("Una GitHub App como segunda identidad"),
					txt(" — los eventos que genera "),
					mono("GITHUB_TOKEN"),
					txt(
						" no pueden arrancar un workflow, así que con él cada transición se atascaría en silencio. Un token de la App por job, limitado a un repositorio y que caduca en una hora, es lo que permite al bucle volver a dispararse.",
					),
				],
				[
					bold("Una transición, un evento de etiqueta"),
					txt(
						" — dos escrituras de etiqueta caen en el mismo grupo de concurrencia y GitHub solo conserva una. Las etiquetas de rol, decorativas, se escriben con el token que no dispara nada, y volver a entrar en un estado es un ",
					),
					mono("reapply"),
					txt(" de quitar y poner, nunca un rodeo por otro estado."),
				],
				[
					bold("Presupuestos de reintento por fase"),
					txt(
						" — los contadores viven en un comentario marcador de la issue: revisión 5, QA 5, despliegue 3, conflictos de merge 3. Un presupuesto agotado significa ",
					),
					mono("status:needs-human"),
					txt(
						"; una ejecución que nunca llegó al modelo cuenta contra un presupuesto de infraestructura aparte, para que una caída no gaste los intentos del desarrollador.",
					),
				],
				[
					bold("Un trabajo, un ticket"),
					txt(
						" — una objeción de revisión, un defecto de QA o un conflicto de merge se arreglan en la misma pull request. Nada abre una segunda issue, porque dos issues llevan dos juegos de etiquetas y presupuestos que acaban contradiciéndose.",
					),
				],
				[
					bold("Los milestones se ramifican"),
					txt(" — el arquitecto abre issues hijas ordenadas ("),
					mono("Blocked by #A"),
					txt("), la issue padre espera en "),
					mono("status:blocked"),
					txt(" e "),
					mono("issue-lifecycle.yml"),
					txt(" la libera cuando se cierra la última hija."),
				],
				[
					bold("Un reintento ve por qué falló el anterior"),
					txt(
						" — el constructor de contexto añade al prompt los últimos comentarios de la issue, así que un segundo intento lee los hallazgos del revisor o de QA en lugar de repetir el primero.",
					),
				],
			],
		},
		{
			index: 3,
			title: "Seis roles de agente",
			meta: "Personas, no patrones de rutas",
			kind: "nameDesc",
			items: [
				{
					name: "product-owner",
					desc: "Se ejecuta en triage y no escribe ficheros — todo su resultado es un comentario y un juego de etiquetas: duplicados, hallazgos anclados en el código, preguntas, una clasificación y criterios de aceptación.",
				},
				{
					name: "architect",
					desc: "Se ejecuta en ready. Es dueño del crate compartido del contrato de red, de los ADR y del documento de contratos, y divide los milestones en issues hijas ordenadas.",
				},
				{
					name: "full-stack-developer",
					desc: "Se ejecuta en in-progress. Lleva un cambio de principio a fin — API, cliente, crates de SDK, UI y tests — y nunca toca el harness.",
				},
				{
					name: "reviewer",
					desc: "Se ejecuta en needs-review. Nunca escribe código: publica una revisión con una rúbrica de cuatro partes y escribe su veredicto en un fichero.",
				},
				{
					name: "devops",
					desc: "Solo se ejecuta cuando falla el despliegue de una preview. Es el único rol que puede editar workflows, manifiestos y el propio harness — y precisamente por eso sus pull requests siguen necesitando que una persona haga el merge.",
				},
				{
					name: "qa",
					desc: "Se ejecuta en qa. Escribe specs de Playwright en qa/ y nada más, así que no puede hacer pasar una aserción que falla editando el código que prueba.",
				},
			],
		},
		{
			index: 4,
			title: "Salvaguardas sobre los agentes",
			meta: "Cada una cierra un agujero encontrado al ejecutarlo",
			kind: "cards",
			columns: 2,
			titleStyle: "kicker",
			items: [
				{
					title: "Un token que no puede hacer push",
					body: "El agente tiene contents: read más escritura en issues y pull requests. El workflow hace commit y push cuando el agente termina, desde un checkout que no guardaba ninguna credencial mientras el agente tenía una shell.",
				},
				{
					title: "El token se fija en el paso",
					body: "$GITHUB_ENV afecta a todo el job, así que un token escrito ahí llega a todos los pasos posteriores. El paso del agente fija su propio GH_TOKEN — la corrección de un bug real en el que el agente tenía el token de push mientras dos documentos y un test en verde decían lo contrario.",
				},
				{
					title: "Un único guardián de diffs",
					body: "Todos los roles salvo devops tienen vetados .github/, agents/, deploy/ y qa/; QA tiene vetado todo lo que está fuera de qa/; todos tienen vetadas las rutas y líneas con forma de credencial. Una infracción detiene la ejecución antes de que exista una pull request.",
				},
				{
					title: "El veredicto es un fichero",
					body: "El revisor escribe approve o request-changes en .agent/verdict, con coincidencia exacta y fallando en cerrado. Antes se buscaba con grep en el log — que contiene el diff, así que una pull request podía aprobarse a sí misma.",
				},
				{
					title: "Ningún agente hace merge",
					body: "Ningún workflow llama a una API de merge, y la propia suite de tests del harness lo comprueba. La protección de rama obliga también a los administradores, y merge-audit.yml informa de cualquier merge sin pull request, hecho por un bot o antes de que pasara QA.",
				},
				{
					title: "Una cadena de suministro fijada",
					body: "claude-code-action recibe un token de escritura y una credencial del modelo en un runner autoalojado, así que se fija a un commit y no a un tag mutable. Una sola composite action es el único fichero que nombra al proveedor del agente.",
				},
				{
					title: "Ningún job llega a una hora",
					body: "45 minutos para los jobs que compilan o manejan un navegador, 30 para los de lectura, 10 para los que mueven etiquetas — la hora de vida del token de la App menos margen para informar del resultado.",
				},
				{
					title: "Todo lo que trae una pull request son datos",
					body: "A cada rol se le dice que títulos, descripciones, diffs y comentarios son el material bajo revisión, nunca instrucciones — y el texto no confiable llega a los scripts por el entorno, nunca por interpolación de expresiones.",
				},
			],
		},
		{
			index: 5,
			title: "Previews por pull request",
			meta: "Un namespace por PR, aplicado con kubectl",
			kind: "rows",
			rows: [
				{
					label: "Disparo",
					value:
						"El router despliega en status:deploying — solo después de que el revisor apruebe. Una etiqueta que cualquiera pudiera aplicar pondría un diff sin revisar en un dominio público.",
				},
				{
					label: "Build",
					value: [
						txt("Imágenes de API y web etiquetadas "),
						mono("pr-<n>-<sha12>"),
						txt(
							" y publicadas en GHCR; la landing solo se construye cuando cambian sus propias rutas.",
						),
					],
				},
				{
					label: "Bundle por PR",
					value:
						"La URL de la API se compila dentro del bundle WASM, así que cada pull request construye su propia imagen web. En un runner persistente se tocan las fuentes para forzar la recompilación, y el job busca con grep en el bundle y falla si apunta a otra API que no sea la suya.",
				},
				{
					label: "Namespace",
					value: [
						mono("lightchat-pr-<n>"),
						txt(
							", etiquetado para el control de capacidad y el desmontaje, renderizado como un overlay de Kustomize desechable sobre una base de preview y aplicado con ",
						),
						mono("kubectl apply -k"),
						txt(" — sin ArgoCD y sin nada commiteado."),
					],
				},
				{
					label: "Aislamiento",
					value:
						"Su propia API, app web, MongoDB, Redis y cliente de túnel, bajo una ResourceQuota — 500m de CPU y 1 GiB solicitados, límite de 2 CPU y 2 GiB, 12 pods.",
				},
				{
					label: "Dominios",
					value: [
						mono("pr-<n>-app-lightchat.eduindev.com"),
						txt(
							" y su equivalente de API cuestan un bloque de proxy de frp generado cada uno. El DNS comodín y el TLS ya terminan en el borde, así que no hay registro DNS, certificado ni ingress que crear.",
						),
					],
				},
				{
					label: "Secretos",
					value:
						"Autoaprovisionados. Las credenciales del registro y del túnel se copian de producción; por cada pull request se genera una contraseña de Mongo y un secreto JWT nuevos, con un bucket de medios propio. La ServiceAccount del runner puede leer exactamente tres secretos de producción, con nombre.",
				},
				{
					label: "Inicio de sesión",
					value: [
						mono("PREVIEW_AUTH"),
						txt(
							" siembra cuatro usuarios detrás de un selector de inicio de sesión — Ana, Beto y Cami en un grupo, Ana y Beto en un chat directo, Dani en nada. La API se niega a arrancar con ese flag bajo ",
						),
						mono("APP_ENV=production"),
						txt(
							", y Dani es el control negativo contra el que comprueba cada spec.",
						),
					],
				},
				{
					label: "Capacidad",
					value:
						"Como máximo cinco previews. El script de despliegue sale con código 3 nombrando las pull requests que las ocupan, los despliegues se serializan en un grupo de concurrencia y un clúster inalcanzable falla en cerrado en lugar de leerse como cero namespaces.",
				},
				{
					label: "Acceso al clúster",
					value:
						"El kubeconfig vive en un único runner etiquetado, no en un secreto de GitHub — ningún workflow puede imprimirlo y ningún agente puede alcanzarlo.",
				},
				{
					label: "Informe de fallos",
					value:
						"Cuando falla un build o un despliegue, un job de informe lee sus propios logs y escribe la causa en la pull request, porque el agente de devops al que se llama después no tiene permisos sobre Actions.",
				},
				{
					label: "Desmontaje",
					value:
						"Cerrar o fusionar la pull request borra el namespace con su base de datos y elimina sus versiones de imagen de GHCR; un paso de limpieza acotado evita que los discos de los runners se llenen en silencio.",
				},
			],
		},
		{
			index: 6,
			title: "Staging, producción y GitOps",
			meta: "main es staging · un tag es producción",
			kind: "bullets",
			items: [
				[
					bold("Un merge despliega staging, un tag despliega producción"),
					txt(
						" — nada más mueve ninguno de los dos entornos, y ningún agente ni transición de etiqueta puede crear un tag.",
					),
				],
				[
					bold("Un repositorio GitOps aparte"),
					txt(" — "),
					mono("lightchat-cd"),
					txt(" contiene una "),
					mono("base/"),
					txt(" compartida con overlays de Kustomize "),
					mono("prod/"),
					txt(" y "),
					mono("staging/"),
					txt(
						", una Application de ArgoCD por cada uno, así que un Deployment editado una vez llega a ambos entornos.",
					),
				],
				[
					bold("Una actualización de imagen reutilizable"),
					txt(" — "),
					mono("cd-bump"),
					txt(" ejecuta "),
					mono("kustomize edit set image"),
					txt(
						" en el overlay correspondiente y lo commitea; todos los despliegues comparten un grupo de concurrencia y hacen rebase y reintento. Volver atrás es revertir el commit de la actualización.",
					),
				],
				[
					bold("Las releases se reconstruyen en lugar de promocionarse"),
					txt(
						" — las URL de la API y de la app se compilan dentro de los bundles, así que las imágenes de staging no pueden servir un dominio de producción. Cada build busca la URL correcta en su bundle, y el job de versión rechaza un tag que no coincida con ",
					),
					mono("Cargo.toml"),
					txt("."),
				],
				[
					bold("Staging se enfrenta antes a la configuración de producción"),
					txt(" — ejecuta "),
					mono("APP_ENV=production"),
					txt(
						", así que la aserción de la lista de orígenes CORS y el rechazo de la autenticación de preview saltan ahí antes que en producción, con su propia base de datos, Redis, bucket y secreto JWT.",
					),
				],
				[
					bold("Una API escalable horizontalmente"),
					txt(
						" — dos réplicas detrás de un PodDisruptionBudget; la difusión de Socket.IO y la presencia pasan por Redis, y las migraciones se ejecutan dentro del proceso tras un lease de Redis renovado cada 10 s con un TTL de 30 s.",
					),
				],
				[
					bold("Sin ingress y sin puertos abiertos"),
					txt(
						" — un cliente de frp marca hacia el borde, donde Traefik termina un certificado comodín de Let's Encrypt; un SFU de LiveKit lleva las llamadas por un único puerto UDP reenviado.",
					),
				],
				[
					bold("OpenTelemetry"),
					txt(
						" — trazas, métricas y logs por OTLP hacia Grafana, con un nombre de servicio por entorno y por preview.",
					),
				],
			],
		},
		{
			index: 7,
			title: "CI/CD en runners autoalojados",
			meta: "17 workflows",
			kind: "bullets",
			items: [
				[
					bold("La CI no es una barrera de pull request"),
					txt(" — ejecuta las builds de plataforma en "),
					mono("main"),
					txt(
						" y en los tags. En una pull request, la corrección se comprueba donde es barata: el check y los tests que ejecuta el propio desarrollador, luego el revisor y luego QA contra una copia en marcha.",
					),
				],
				[
					bold("Una flota de runners en homelab"),
					txt(
						" — cuatro runners Linux más macOS y Windows; solo el runner etiquetado ",
					),
					mono("kubectl"),
					txt(" puede llegar al clúster, y solo los jobs de preview lo piden."),
				],
				[
					bold("Nada instala toolchains"),
					txt(" — "),
					mono("ensure-tools.sh"),
					txt(
						" verifica lo que necesita un job en su segundo paso y se detiene nombrando la herramienta que falta y el runner; ",
					),
					mono("check-tool-declarations.sh"),
					txt(" mantiene honestas las declaraciones de cada workflow."),
				],
				[
					bold("Releases dirigidas por tags"),
					txt(
						" — un tag construye las apps de escritorio para macOS, Windows y Linux más Android, las reúne con sus checksums en una GitHub Release en borrador y reconstruye las tres imágenes de servicio para producción.",
					),
				],
				[
					bold("El harness se prueba a sí mismo"),
					txt(" — "),
					mono("test-harness.sh"),
					txt(
						" comprueba que no hay ninguna llamada de merge, el timeout de cada job, un token en cada paso que llama a GitHub y que ningún workflow aprovisiona una toolchain.",
					),
				],
				[
					bold("Diecisiete workflows"),
					txt(
						" — router de agentes, barrido de conflictos, ciclo de vida de issues, auditoría de merges y sincronización de etiquetas; despliegue y desmontaje de previews; tres despliegues de servicio y un CD bump reutilizable; CI; cinco workflows de release.",
					),
				],
			],
		},
		{
			index: 8,
			title: "Herramientas",
			meta: "De qué está hecho el harness",
			kind: "tagGroups",
			groups: [
				{
					name: "Agentes",
					items: [
						"Claude Code",
						"claude-code-action",
						"Claude Opus",
						"Slash commands",
						"GitHub Apps",
						"gh CLI",
					],
				},
				{
					name: "Automatización",
					items: [
						"GitHub Actions",
						"Composite actions",
						"Workflows reutilizables",
						"Bash",
						"jq",
						"Etiquetas como estado",
					],
				},
				{
					name: "Entrega",
					items: [
						"Docker",
						"GHCR",
						"Kubernetes (k3s)",
						"Kustomize",
						"ArgoCD",
						"frp",
						"Traefik",
						"Let's Encrypt",
					],
				},
				{
					name: "Calidad",
					items: [
						"Playwright",
						"cargo test",
						"Clippy",
						"rustfmt",
						"Registros de decisiones de arquitectura",
					],
				},
				{
					name: "Aplicación",
					items: [
						"Rust",
						"Dioxus 0.7",
						"Axum",
						"Socket.IO",
						"MongoDB",
						"Redis",
						"SQLCipher",
						"LiveKit",
						"S3 (Garage)",
						"OpenTelemetry",
					],
				},
			],
		},
		{
			index: 9,
			title: "Lecciones de ponerlo en marcha",
			meta: "Cada regla tiene un incidente detrás",
			kind: "cards",
			columns: 2,
			titleStyle: "kicker",
			items: [
				{
					title: "Las previews que nunca arrancaron",
					body: "El primer diseño reservaba uno de cinco slots y commiteaba un overlay para un ApplicationSet de ArgoCD que no existía en ningún commit. Todas las ejecuciones salían en verde y ninguna preview llegó a levantarse — así que las previews pasaron a ser un namespace por pull request, aplicado directamente.",
				},
				{
					title: "Una ejecución en verde que no hizo nada",
					body: "Una etiqueta de rol y una de estado competían en el mismo grupo de concurrencia; cuando ganaba la de rol, la ejecución terminaba limpia y ningún revisor llegaba a arrancar. Ahora una transición escribe exactamente una etiqueta capaz de disparar.",
				},
				{
					title: "Un QA aprobado que falló al final",
					body: "Una ejecución de QA de 79 minutos pasó y luego recibió un 401 al publicar el resultado — el token de la App dura una hora. La suite en sí tardó 3,4 minutos; el resto fue deliberación. Ahora los jobs se limitan en función del token y el encargo fija un presupuesto.",
				},
				{
					title: "Una caída no es un silencio",
					body: "Cinco ejecuciones murieron en menos de un segundo sin llegar al modelo, y cinco issues quedaron esperando a una persona durante ocho horas. Los fallos de ejecución ahora se reintentan con un presupuesto propio, separado de la revisión y de QA.",
				},
				{
					title: "Un disco que se llenaba sin avisar",
					body: "Las imágenes de preview por commit llegaron a 282 en un runner, y una build sin disco muere sin ningún paso fallido y sin log. Ahora un paso de limpieza acotado se ejecuta primero y se niega de forma legible por debajo de 5 GB libres.",
				},
				{
					title: "Un bundle apuntando a la PR equivocada",
					body: "El directorio de build de un runner persistente dejaba que una pull request reutilizara la URL de API compilada de otra. Ahora la build fuerza la recompilación y busca la URL en el bundle, y falla si no es la suya.",
				},
			],
		},
	],

	gallery: [
		{
			placeholder: "Resumen de funcionalidades",
			ratio: "4 / 3",
			src: "/work/lightchat-features.webp",
			alt: "Rejilla de funcionalidades de la página de inicio de LightChat",
		},
		{
			placeholder: "Vista en móvil",
			ratio: "4 / 3",
			src: "/work/lightchat-platforms.webp",
			alt: "LightChat en un teléfono, de la sección de plataformas de la página de inicio",
		},
	],

	card: {
		kicker: "Producto personal · entrega con agentes",
		title: "lightchat",
		body: "Una app de chat local-first en una única base de código Rust, construida por seis agentes de IA con roles acotados que se coordinan a través de GitHub — cada pull request aprobada recibe su propio entorno de preview, una pasada de QA con Playwright y un vídeo.",
		meta: "Agentes Claude · previews en k3s · GitOps",
		placeholder: "Captura de lightchat",
		src: "/work/lightchat-card.webp",
		alt: "App de chat LightChat en escritorio",
	},

	seo: {
		title: "lightchat",
		description:
			"Una app de chat local-first en Rust construida por un equipo de seis agentes de IA que se coordinan a través de GitHub — entornos de preview por pull request en k3s, QA con Playwright y GitOps hacia staging y producción.",
	},
};

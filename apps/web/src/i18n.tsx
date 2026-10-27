import { createContext, type ReactNode, useContext, useState } from "react"
import { m } from "./paraglide/messages"
import {
	baseLocale,
	deLocalizeUrl as paraglideDeLocalizeUrl,
	extractLocaleFromUrl,
	getLocale,
	isLocale,
	type Locale,
	locales,
	localizeUrl as paraglideLocalizeUrl,
	setLocale as paraglideSetLocale
} from "./paraglide/runtime"

export { extractLocaleFromUrl, getLocale, m }
export const SUPPORTED_LOCALES = locales
export type AhademyLocale = Locale
export const DEFAULT_LOCALE: AhademyLocale = baseLocale
export const isAhademyLocale = isLocale

export const extractLocaleFromPathname = (
	pathname: string
): AhademyLocale | undefined =>
	extractLocaleFromUrl(new URL(pathname, "http://localhost"))

export const deLocalizeUrl = (inputUrl: URL): URL =>
	paraglideDeLocalizeUrl(inputUrl)

export const localizeUrl = (
	inputUrl: URL,
	localeOrOptions?: AhademyLocale | { readonly locale?: AhademyLocale }
): URL => {
	if (typeof localeOrOptions === "string") {
		return paraglideLocalizeUrl(inputUrl, { locale: localeOrOptions })
	}
	if (localeOrOptions?.locale !== undefined) {
		return paraglideLocalizeUrl(inputUrl, { locale: localeOrOptions.locale })
	}
	return paraglideLocalizeUrl(inputUrl)
}

export interface I18nMessages {
	readonly brand: {
		readonly name: string
		readonly badge: string
		readonly tagline: string
	}
	readonly nav: {
		readonly ariaLabel: string
		readonly learn: string
		readonly applications: string
		readonly exam: string
		readonly progress: string
		readonly community: string
		readonly admin: string
		readonly byok: string
		readonly languageLabel: string
		readonly viLabel: string
		readonly enLabel: string
		readonly themeLabel: string
		readonly lightLabel: string
		readonly darkLabel: string
		readonly systemLabel: string
	}
	readonly conceptReader: {
		readonly realWorldAria: string
		readonly step1Title: string
		readonly analogyAria: string
		readonly step2Title: string
	}
	readonly stepper: {
		readonly sectionAria: string
		readonly defaultTitle: string
		readonly goalPrefix: string
		readonly startButton: string
		readonly findingFormulaPrefix: string
		readonly retryButton: string
		readonly completedMessage: string
		readonly flipToForwardButton: string
		readonly step4Title: string
		readonly finalAnswerPrefix: string
	}
	readonly exam: {
		readonly sectionAria: string
		readonly paletteTitle: string
		readonly timeLabel: string
		readonly submitButton: string
		readonly questionPrefix: string
		readonly flagActive: string
		readonly flagInactive: string
		readonly trueButton: string
		readonly falseButton: string
		readonly shortAnswerAria: string
		readonly shortAnswerPlaceholder: string
		readonly minutesSuffix: string
		readonly questionCountPrefix: string
		readonly questionCountSuffix: string
		readonly startExamButton: string
		readonly syncingTitle: string
		readonly syncingBody: string
		readonly continueExamButton: string
		readonly confirmSubmitTitle: string
		readonly confirmSubmitBody: string
		readonly confirmSubmitButton: string
		readonly scoreResultPrefix: string
		readonly scorePointsSuffix: string
		readonly fullyCorrectPrefix: string
		readonly inspectQuestionPrefix: string
		readonly reviewDetailPrefix: string
		readonly backToSummaryButton: string
		readonly reviewBackwardTitle: string
	}
	readonly progress: {
		readonly sectionAria: string
		readonly completedExamsTitle: string
		readonly averageScoreTitle: string
		readonly masteredConceptsTitle: string
		readonly needsReviewTitle: string
		readonly masteryBadgeFormat: (correct: number, attempts: number) => string
		readonly leaderboardTitle: string
		readonly colRank: string
		readonly colStudent: string
		readonly colBestScore: string
		readonly colDuration: string
	}
	readonly community: {
		readonly sectionAria: string
		readonly heading: string
		readonly subheading: string
		readonly newQuestionTitle: string
		readonly newQuestionDescription: string
		readonly titleInputAria: string
		readonly titleInputPlaceholder: string
		readonly bodyInputAria: string
		readonly bodyInputPlaceholder: string
		readonly postQuestionButton: string
		readonly analogiesHeading: string
		readonly byAuthorPrefix: string
		readonly helpfulButtonFormat: (count: number) => string
		readonly threadsHeading: string
		readonly explainedByPrefix: string
		readonly everydayAnalogyLabel: string
		readonly backwardHintLabel: string
		readonly replyFormHeading: string
		readonly replyAnalogyAriaPrefix: string
		readonly replyAnalogyPlaceholder: string
		readonly replyHintAriaPrefix: string
		readonly replyHintPlaceholder: string
		readonly sendExplanationButton: string
		readonly topExplainersTitle: string
		readonly topExplainersDescription: string
		readonly colMember: string
		readonly colHelpfulVotes: string
		readonly colApprovedAnalogies: string
		readonly colReplies: string
	}
	readonly byok: {
		readonly asideAria: string
		readonly title: string
		readonly badge: string
		readonly description: string
		readonly apiKeyLabel: string
		readonly questionLabel: string
		readonly questionPlaceholder: string
		readonly defaultPromptPlaceholder: string
		readonly missingKeyError: string
		readonly missingQuestionError: string
		readonly generatingButton: string
		readonly generateButton: string
		readonly hidePromptButton: string
		readonly showPromptButton: string
		readonly systemPromptHeading: string
		readonly shareWithCommunityButton: string
		readonly practiceStepperTitle: string
	}
	readonly admin: {
		readonly sectionAria: string
		readonly routeBadge: string
		readonly questionCountSuffix: string
		readonly uploadCardTitle: string
		readonly uploadCardDescription: string
		readonly uploadDropzoneTitle: string
		readonly uploadDropzoneDescription: string
		readonly uploadedPackReadyPrefix: string
		readonly questionPrefix: string
		readonly editQuestionButton: string
		readonly editingQuestionPrefix: string
		readonly insertPyramidButton: string
		readonly insertPedigreeButton: string
		readonly markdownContentAriaPrefix: string
		readonly sidebarGroupWorkspace: string
		readonly sidebarNavExams: string
		readonly sidebarNavStorage: string
		readonly sidebarNavModeration: string
		readonly sidebarBackToStudent: string
		readonly livePreviewLabel: string
	}
	readonly footer: {
		readonly ariaLabel: string
		readonly methodologyTitle: string
		readonly step1: string
		readonly step2: string
		readonly step3: string
		readonly step4: string
		readonly navigationTitle: string
		readonly stackTitle: string
		readonly stackR2: string
		readonly stackDb: string
		readonly stackByok: string
		readonly copyright: string
	}
}

export const createMessagesForLocale = (locale: AhademyLocale): I18nMessages => {
	const opt = { locale } as const
	return {
		brand: {
			name: m.brand_name({}, opt),
			badge: m.brand_badge({}, opt),
			tagline: m.brand_tagline({}, opt)
		},
		nav: {
			ariaLabel: m.nav_aria_label({}, opt),
			learn: m.nav_learn({}, opt),
			applications: locale === "en" ? "Real-World STEM" : "Ứng dụng thực tế",
			exam: m.nav_exam({}, opt),
			progress: m.nav_progress({}, opt),
			community: m.nav_community({}, opt),
			admin: m.nav_admin({}, opt),
			byok: m.nav_byok({}, opt),
			languageLabel: m.nav_language_label({}, opt),
			viLabel: m.nav_vi_label({}, opt),
			enLabel: m.nav_en_label({}, opt),
			themeLabel: m.nav_theme_label({}, opt),
			lightLabel: m.nav_light_label({}, opt),
			darkLabel: m.nav_dark_label({}, opt),
			systemLabel: m.nav_system_label({}, opt)
		},
		conceptReader: {
			realWorldAria: m.concept_reader_real_world_aria({}, opt),
			step1Title: m.concept_reader_step1_title({}, opt),
			analogyAria: m.concept_reader_analogy_aria({}, opt),
			step2Title: m.concept_reader_step2_title({}, opt)
		},
		stepper: {
			sectionAria: m.stepper_section_aria({}, opt),
			defaultTitle: m.stepper_default_title({}, opt),
			goalPrefix: m.stepper_goal_prefix({}, opt),
			startButton: m.stepper_start_button({}, opt),
			findingFormulaPrefix: m.stepper_finding_formula_prefix({}, opt),
			retryButton: m.stepper_retry_button({}, opt),
			completedMessage: m.stepper_completed_message({}, opt),
			flipToForwardButton: m.stepper_flip_to_forward_button({}, opt),
			step4Title: m.stepper_step4_title({}, opt),
			finalAnswerPrefix: m.stepper_final_answer_prefix({}, opt)
		},
		exam: {
			sectionAria: m.exam_section_aria({}, opt),
			paletteTitle: m.exam_palette_title({}, opt),
			timeLabel: m.exam_time_label({}, opt),
			submitButton: m.exam_submit_button({}, opt),
			questionPrefix: m.exam_question_prefix({}, opt),
			flagActive: m.exam_flag_active({}, opt),
			flagInactive: m.exam_flag_inactive({}, opt),
			trueButton: m.exam_true_button({}, opt),
			falseButton: m.exam_false_button({}, opt),
			shortAnswerAria: m.exam_short_answer_aria({}, opt),
			shortAnswerPlaceholder: m.exam_short_answer_placeholder({}, opt),
			minutesSuffix: m.exam_minutes_suffix({}, opt),
			questionCountPrefix: m.exam_question_count_prefix({}, opt),
			questionCountSuffix: m.exam_question_count_suffix({}, opt),
			startExamButton: m.exam_start_exam_button({}, opt),
			syncingTitle: m.exam_syncing_title({}, opt),
			syncingBody: m.exam_syncing_body({}, opt),
			continueExamButton: m.exam_continue_exam_button({}, opt),
			confirmSubmitTitle: m.exam_confirm_submit_title({}, opt),
			confirmSubmitBody: m.exam_confirm_submit_body({}, opt),
			confirmSubmitButton: m.exam_confirm_submit_button({}, opt),
			scoreResultPrefix: m.exam_score_result_prefix({}, opt),
			scorePointsSuffix: m.exam_score_points_suffix({}, opt),
			fullyCorrectPrefix: m.exam_fully_correct_prefix({}, opt),
			inspectQuestionPrefix: m.exam_inspect_question_prefix({}, opt),
			reviewDetailPrefix: m.exam_review_detail_prefix({}, opt),
			backToSummaryButton: m.exam_back_to_summary_button({}, opt),
			reviewBackwardTitle: m.exam_review_backward_title({}, opt)
		},
		progress: {
			sectionAria: m.progress_section_aria({}, opt),
			completedExamsTitle: m.progress_completed_exams_title({}, opt),
			averageScoreTitle: m.progress_average_score_title({}, opt),
			masteredConceptsTitle: m.progress_mastered_concepts_title({}, opt),
			needsReviewTitle: m.progress_needs_review_title({}, opt),
			masteryBadgeFormat: (correct, attempts) =>
				m.progress_mastery_badge({ correct, attempts }, opt),
			leaderboardTitle: m.progress_leaderboard_title({}, opt),
			colRank: m.progress_col_rank({}, opt),
			colStudent: m.progress_col_student({}, opt),
			colBestScore: m.progress_col_best_score({}, opt),
			colDuration: m.progress_col_duration({}, opt)
		},
		community: {
			sectionAria: m.community_section_aria({}, opt),
			heading: m.community_heading({}, opt),
			subheading: m.community_subheading({}, opt),
			newQuestionTitle: m.community_new_question_title({}, opt),
			newQuestionDescription: m.community_new_question_description({}, opt),
			titleInputAria: m.community_title_input_aria({}, opt),
			titleInputPlaceholder: m.community_title_input_placeholder({}, opt),
			bodyInputAria: m.community_body_input_aria({}, opt),
			bodyInputPlaceholder: m.community_body_input_placeholder({}, opt),
			postQuestionButton: m.community_post_question_button({}, opt),
			analogiesHeading: m.community_analogies_heading({}, opt),
			byAuthorPrefix: m.community_by_author_prefix({}, opt),
			helpfulButtonFormat: (count) => m.community_helpful_button({ count }, opt),
			threadsHeading: m.community_threads_heading({}, opt),
			explainedByPrefix: m.community_explained_by_prefix({}, opt),
			everydayAnalogyLabel: m.community_everyday_analogy_label({}, opt),
			backwardHintLabel: m.community_backward_hint_label({}, opt),
			replyFormHeading: m.community_reply_form_heading({}, opt),
			replyAnalogyAriaPrefix: m.community_reply_analogy_aria_prefix({}, opt),
			replyAnalogyPlaceholder: m.community_reply_analogy_placeholder({}, opt),
			replyHintAriaPrefix: m.community_reply_hint_aria_prefix({}, opt),
			replyHintPlaceholder: m.community_reply_hint_placeholder({}, opt),
			sendExplanationButton: m.community_send_explanation_button({}, opt),
			topExplainersTitle: m.community_top_explainers_title({}, opt),
			topExplainersDescription: m.community_top_explainers_description({}, opt),
			colMember: m.community_col_member({}, opt),
			colHelpfulVotes: m.community_col_helpful_votes({}, opt),
			colApprovedAnalogies: m.community_col_approved_analogies({}, opt),
			colReplies: m.community_col_replies({}, opt)
		},
		byok: {
			asideAria: m.byok_aside_aria({}, opt),
			title: m.byok_title({}, opt),
			badge: m.byok_badge({}, opt),
			description: m.byok_description({}, opt),
			apiKeyLabel: m.byok_api_key_label({}, opt),
			questionLabel: m.byok_question_label({}, opt),
			questionPlaceholder: m.byok_question_placeholder({}, opt),
			defaultPromptPlaceholder: m.byok_default_prompt_placeholder({}, opt),
			missingKeyError: m.byok_missing_key_error({}, opt),
			missingQuestionError: m.byok_missing_question_error({}, opt),
			generatingButton: m.byok_generating_button({}, opt),
			generateButton: m.byok_generate_button({}, opt),
			hidePromptButton: m.byok_hide_prompt_button({}, opt),
			showPromptButton: m.byok_show_prompt_button({}, opt),
			systemPromptHeading: m.byok_system_prompt_heading({}, opt),
			shareWithCommunityButton: m.byok_share_with_community_button({}, opt),
			practiceStepperTitle: m.byok_practice_stepper_title({}, opt)
		},
		admin: {
			sectionAria: m.admin_section_aria({}, opt),
			routeBadge: m.admin_route_badge({}, opt),
			questionCountSuffix: m.admin_question_count_suffix({}, opt),
			uploadCardTitle: m.admin_upload_card_title({}, opt),
			uploadCardDescription: m.admin_upload_card_description({}, opt),
			uploadDropzoneTitle: m.admin_upload_dropzone_title({}, opt),
			uploadDropzoneDescription: m.admin_upload_dropzone_description({}, opt),
			uploadedPackReadyPrefix: m.admin_uploaded_pack_ready_prefix({}, opt),
			questionPrefix: m.admin_question_prefix({}, opt),
			editQuestionButton: m.admin_edit_question_button({}, opt),
			editingQuestionPrefix: m.admin_editing_question_prefix({}, opt),
			insertPyramidButton: m.admin_insert_pyramid_button({}, opt),
			insertPedigreeButton: m.admin_insert_pedigree_button({}, opt),
			markdownContentAriaPrefix: m.admin_markdown_content_aria_prefix({}, opt),
			sidebarGroupWorkspace: m.admin_sidebar_group_workspace({}, opt),
			sidebarNavExams: m.admin_sidebar_nav_exams({}, opt),
			sidebarNavStorage: m.admin_sidebar_nav_storage({}, opt),
			sidebarNavModeration: m.admin_sidebar_nav_moderation({}, opt),
			sidebarBackToStudent: m.admin_sidebar_back_to_student({}, opt),
			livePreviewLabel: m.admin_live_preview_label({}, opt)
		},
		footer: {
			ariaLabel: m.footer_aria_label({}, opt),
			methodologyTitle: m.footer_methodology_title({}, opt),
			step1: m.footer_step1({}, opt),
			step2: m.footer_step2({}, opt),
			step3: m.footer_step3({}, opt),
			step4: m.footer_step4({}, opt),
			navigationTitle: m.footer_navigation_title({}, opt),
			stackTitle: m.footer_stack_title({}, opt),
			stackR2: m.footer_stack_r2({}, opt),
			stackDb: m.footer_stack_db({}, opt),
			stackByok: m.footer_stack_byok({}, opt),
			copyright: m.footer_copyright({}, opt)
		}
	}
}

export const MESSAGES: Record<AhademyLocale, I18nMessages> = {
	vi: createMessagesForLocale("vi"),
	en: createMessagesForLocale("en")
}

export interface AhademyI18nContextValue {
	readonly locale: AhademyLocale
	readonly setLocale: (next: AhademyLocale) => void
	readonly t: I18nMessages
}

const AhademyI18nContext = createContext<AhademyI18nContextValue>({
	locale: DEFAULT_LOCALE,
	setLocale: () => {},
	t: MESSAGES[DEFAULT_LOCALE]
})

export function AhademyI18nProvider({
	initialLocale,
	onLocaleChange,
	children
}: {
	readonly initialLocale?: AhademyLocale | undefined
	readonly onLocaleChange?: ((locale: AhademyLocale) => void) | undefined
	readonly children: ReactNode
}) {
	const [locale, setLocaleState] = useState<AhademyLocale>(
		() => initialLocale ?? getLocale()
	)

	const setLocale = (next: AhademyLocale) => {
		setLocaleState(next)
		void paraglideSetLocale(next, { reload: false })
		onLocaleChange?.(next)
	}

	return (
		<AhademyI18nContext.Provider
			value={{
				locale,
				setLocale,
				t: MESSAGES[locale]
			}}
		>
			{children}
		</AhademyI18nContext.Provider>
	)
}

export const useI18n = (): AhademyI18nContextValue =>
	useContext(AhademyI18nContext)

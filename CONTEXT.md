# Tracebook

Tracebook is an educational platform for Vietnamese students from primary school to university. It teaches STEM subjects through real-world phenomena, plain analogies, backward problem-solving trees, and timed mock exams.

## Language

### Curriculum

**EducationStage**:
One of the four tiers in the Vietnamese education system: Primary, Middle, High School, or University.
_Avoid_: SchoolType, Level, Tier

**GradeOrTrack**:
A specific grade from Grade 1 to Grade 12, or a university major track inside an `EducationStage`.
_Avoid_: Class, Year, Cohort

**Subject**:
A discipline taught within a `GradeOrTrack`, such as Math, Physics, or Chemistry.
_Avoid_: Course, Module

**Topic**:
A curriculum chapter inside a `Subject` that groups related concepts.
_Avoid_: Unit, Section, Category

**Concept**:
An atomic lesson unit that answers one question about how the world works and how to solve problems about it.
_Avoid_: Article, Page, Chapter

### Learning and problem solving

**RealWorldHook**:
The opening block of a `Concept` that explains how a physical machine or natural phenomenon uses the concept in daily life.
_Avoid_: Motivation, Intro, Trivia

**AnalogyBlock**:
A plain-language comparison that maps an abstract formula or mechanism to an everyday object or situation.
_Avoid_: Metaphor, ELI5Text, SimpleNote

**BackwardTree**:
A directed graph of steps that starts at the target quantity a problem asks for and traces backward to the given facts.
_Avoid_: SolutionSteps, HintList, Walkthrough

**GoalNode**:
The root node of a `BackwardTree` that represents the final quantity or proof a student must find.
_Avoid_: Target, OutputNode, AnswerNode

**FormulaOrRuleNode**:
An intermediate node in a `BackwardTree` that names the law, equation, or deduction rule needed to compute its parent node.
_Avoid_: StepNode, Operation, Equation

**GivenFactNode**:
A leaf node in a `BackwardTree` that matches a known value or condition stated in the problem prompt.
_Avoid_: InputNode, Leaf, KnownVariable

**ForwardExecution**:
The top-to-bottom sequence of calculations produced by inverting a completed `BackwardTree` for writing on an exam paper.
_Avoid_: StandardSolution, TextbookWay, FinalProof

**ConceptPack**:
An immutable, versioned JSON file stored in Cloudflare R2 that contains the full content and `BackwardTree` for one `Concept`.
_Avoid_: LessonBlob, ContentFile, StaticPayload

### Assessment and progress

**MockExam**:
A timed test blueprint that matches an official Vietnamese examination format, such as the Grade 10 entrance exam or the THPT Quoc Gia exam.
_Avoid_: Quiz, TestPaper, Assessment

**MultipleChoiceQuestion**:
An exam item with four choices where exactly one choice is correct.
_Avoid_: SingleSelect, TypeOneQuestion

**TrueFalseClusterQuestion**:
An exam item with one stem and four independent true-or-false statements scored on a non-linear scale of 0.1, 0.25, 0.5, and 1.0 points.
_Avoid_: MultiBoolean, CompoundQuestion

**ShortResponseQuestion**:
An exam item where the student computes and enters a numerical value without choices.
_Avoid_: FillInBlank, FreeTextQuestion

**ExamAttempt**:
A recorded run of a `MockExam` by a student, including start time, submitted answers, score breakdown, and missed concepts.
_Avoid_: Submission, TestRun, ResultRow

**ConceptMastery**:
A per-student record that tracks accuracy and backward-step failure points for one `Concept` over time.
_Avoid_: SkillScore, UserProgress, Proficiency

### Community

**Thread**:
A discussion container attached either to a specific `Concept`, a specific exam question, or a general forum category.
_Avoid_: Post, Topic, CommentSection

**CommunityAnalogy**:
A student-submitted or teacher-submitted `AnalogyBlock` or `BackwardTree` explanation that other users can upvote.
_Avoid_: UserNote, CrowdsourcedTip

**HelpfulVote**:
An upvote cast by a student on a `CommunityAnalogy` or `Thread` reply that increases the author's explainer ranking.
_Avoid_: Like, Karma, Star

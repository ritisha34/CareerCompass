export function createStudyPromptUrl(skill, role) {
  const prompt = `Act as a patient, practical career-skills tutor. Help me learn ${skill} from absolute beginner level through the basics needed to be ready for a fresher / entry-level ${role} role at a company.

Teach progressively: first check my current level, then make a clear beginner-to-job-ready learning path with short lessons, plain-language explanations, hands-on exercises, and checkpoints. Ask me to try each exercise before showing a solution, give specific feedback, and adapt the pace to my answers.

Include:
- The core concepts and practical ${skill} tools I should learn, what each tool is used for, and how to get started safely.
- A small, realistic open-source project that uses ${skill}, suitable for a beginner portfolio. Provide the project brief, milestones, suggested repository structure, and a first issue I can complete.
- A real public open-source repository where a beginner can learn or contribute. Verify that the link and contribution instructions are real before recommending it; if you cannot verify them, say so and give me search terms instead. Explain how to set up the project, find a good first issue, follow its contribution guide, make a small change, test it, and submit a respectful pull request. Never imply I have contributed until I actually do.
- Common beginner mistakes, ways to test my work, and a final practical assessment.
- Entry-level interview questions and a small work-style task for ${role}, with a rubric and hints before answers.

Keep the plan realistic, use free resources where possible, distinguish essential from optional tools, and do not claim any course, repository, or credential is endorsed by an employer. Start with the level-check question.`

  return `https://chatgpt.com/?q=${encodeURIComponent(prompt)}`
}

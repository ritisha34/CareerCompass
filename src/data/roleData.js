export const roleRequirements = {
  'Data Analyst': [
    { name: 'SQL', weight: 25 },
    { name: 'Excel', weight: 20 },
    { name: 'Data Visualization', weight: 15 },
    { name: 'Statistics', weight: 20 },
    { name: 'Python', weight: 20 },
  ],
  'Web Developer': [
    { name: 'HTML & CSS', weight: 20 },
    { name: 'JavaScript', weight: 25 },
    { name: 'React', weight: 20 },
    { name: 'Git', weight: 15 },
    { name: 'APIs', weight: 20 },
  ],
  'Product Manager': [
    { name: 'User Research', weight: 20 },
    { name: 'Roadmapping', weight: 20 },
    { name: 'Analytics', weight: 20 },
    { name: 'Stakeholder Communication', weight: 25 },
    { name: 'Prioritization', weight: 15 },
  ],
}

export const roleInterviewQuestions = {
  'Data Analyst': [
    { id: 'data-analyst-sql', skill: 'SQL', question: 'A sales table contains customer_id and amount. How would you find the ten customers with the highest total sales?' },
    { id: 'data-analyst-excel', skill: 'Excel', question: 'A spreadsheet has one row per order. How would you summarize monthly revenue by region and check the result for errors?' },
    { id: 'data-analyst-visualization', skill: 'Data Visualization', question: 'A team wants to understand how sales change month to month across regions. Which chart would you choose and what would you avoid?' },
    { id: 'data-analyst-statistics', skill: 'Statistics', question: 'A campaign group has higher average sales than a comparison group. What would you check before concluding the campaign caused the increase?' },
    { id: 'data-analyst-python', skill: 'Python', question: 'A dataset has missing prices and duplicate orders. How would you inspect and prepare it with Python before analysis?' },
  ],
  'Web Developer': [
    { id: 'web-developer-html-css', skill: 'HTML & CSS', question: 'How would you build a responsive sign-up form that remains usable with a keyboard and screen reader?' },
    { id: 'web-developer-javascript', skill: 'JavaScript', question: 'How would you handle an asynchronous request that can succeed, return an error, or take too long?' },
    { id: 'web-developer-react', skill: 'React', question: 'A search box filters a list as a user types. How would you structure the component state and render the results?' },
    { id: 'web-developer-git', skill: 'Git', question: 'Describe the steps you would take to make a small bug fix on a shared Git project and open it for review.' },
    { id: 'web-developer-apis', skill: 'APIs', question: 'How would a web page request data from an API and present loading, empty, and failure states?' },
  ],
  'Product Manager': [
    { id: 'product-manager-research', skill: 'User Research', question: 'How would you learn why new users abandon onboarding without leading them toward a preferred answer?' },
    { id: 'product-manager-roadmapping', skill: 'Roadmapping', question: 'How would you turn a company objective and several customer problems into a clear quarterly roadmap?' },
    { id: 'product-manager-analytics', skill: 'Analytics', question: 'An activation metric drops after a release. How would you investigate the change and communicate what you know?' },
    { id: 'product-manager-stakeholders', skill: 'Stakeholder Communication', question: 'Two stakeholders want conflicting features for the same release. How would you align them on a decision?' },
    { id: 'product-manager-prioritization', skill: 'Prioritization', question: 'You have three plausible features and one engineering team. What evidence and criteria would you use to prioritize them?' },
  ],
}

export const allSkills = [...new Set(
  Object.values(roleRequirements).flatMap((requirements) => requirements.map((skill) => skill.name)),
)]

export const skillAliases = {
  SQL: /\b(?:sql|postgres(?:ql)?|mysql|sqlite)\b/i,
  Excel: /\b(?:excel|pivot tables?|spreadsheets?)\b/i,
  'Data Visualization': /\b(?:data visuali[sz]ation|tableau|power\s?bi|matplotlib|seaborn)\b/i,
  Statistics: /\b(?:statistics|statistical|hypothesis testing|probability)\b/i,
  Python: /\bpython\b/i,
  'HTML & CSS': /\b(?:html|css|responsive design)\b/i,
  JavaScript: /\b(?:javascript|ecmascript|typescript)\b/i,
  React: /\breact(?:\.js)?\b/i,
  Git: /\b(?:git|github|version control)\b/i,
  APIs: /\b(?:apis?|rest|http requests?)\b/i,
  'User Research': /\b(?:user research|user interviews|usability testing)\b/i,
  Roadmapping: /\b(?:roadmaps?|product strategy)\b/i,
  Analytics: /\b(?:product analytics|event analytics|metrics)\b/i,
  'Stakeholder Communication': /\b(?:stakeholders?|cross-functional communication)\b/i,
  Prioritization: /\b(?:prioriti[sz]ation|rice scoring|impact effort)\b/i,
}

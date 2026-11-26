# Hybrid recommendation engine — viva guide

## What the SRS requires

Section 5.5 of `Web_Based_AI_Career_Guidance_System_IE_Report(1).docx` combines deterministic rule matching and content-based cosine similarity, with weights stored in configuration. The document does not provide exact starting percentages. This implementation chooses 60% rules and 40% cosine as a transparent initial configuration, not an experimentally proven optimum.

## Step 1: Represent student and career attributes

Skill IDs are stable database UUIDs. Proficiency is 0–5; divide by 5 for vector encoding. Interests, personality, fields of study and education levels use binary 0/1 features. Student and career vectors use the same sorted union of feature IDs within a run. No text embedding API is involved. Each feature means exactly one attribute.

Missing skills are 0. Empty sets produce 0 for their rule category, except an unspecified academic restriction is open to everyone. GPA is stored but does not contribute to the score. Profiles are validated before engine invocation. All active careers are scored; there is no hidden eligibility exclusion or minimum-score threshold. Low matches remain visibly low.

## Step 2: Rule-based score

- Skills: 40 × mean(min(student proficiency / required proficiency, 1)).
- Interests: 30 × fraction of career interests the student selected.
- Academics: 10 for compatible education level and 10 for compatible study field.
- Personality: 10 × fraction of career preferences the student selected.
- Penalty: subtract 5 initially for each essential skill with student proficiency 0.
- Clamp the final rule score between 0 and 100.

The four category weights are implementation defaults (40/30/20/10) and are documented here. The admin screen changes the final rule/cosine weights and essential-skill penalty. A partially learned essential skill still appears as a gap but does not incur the absence penalty. The base skill score already reflects partial proficiency.

## Step 3: Cosine similarity

`cosine(A,B) = dot(A,B) / (norm(A) × norm(B))`

All features are nonnegative; similarity lies between 0 and 1. If either vector has magnitude 0, return 0. Unequal dimensions, negative and nonfinite features are rejected. Multiply by 100 to obtain the similarity component.

## Step 4: Final score and ranking

`final = rule_score × rule_weight + cosine_score × cosine_weight`

Weights must be nonnegative and sum to 1. Final display scores are rounded to two decimal places. Sort descending; equal scores break ties by career UUID for deterministic output. Explanations use actual matches, gaps and academic compatibility. They never invent aptitude claims.

## Fully worked example

Student: bachelor in Computer Science, JavaScript 3/5, React 0/5, software interest and analytical preference.

Developer career: JavaScript 3/5 (essential), React 3/5 (essential), software interest, analytical preference, Computer Science field, bachelor education.

Designer career: Visual Design 3/5 (essential), design interest, creative preference, Design field, bachelor education.

Matched Developer skill: JavaScript. Missing: React, marked essential.

| Rule component            |             Developer | Designer |
| ------------------------- | --------------------: | -------: |
| Skills                    | (1 + 0) / 2 × 40 = 20 |        0 |
| Interests                 |                    30 |        0 |
| Education                 |                    10 |       10 |
| Study field               |                    10 |        0 |
| Personality               |                    10 |        0 |
| Essential absence penalty |                    −5 |       −5 |
| Rule score                |                    75 |        5 |

For readability, write the common vector order as [JavaScript, React, Visual Design, software interest, design interest, analytical, creative, Computer Science, Design, bachelor]. The production engine sorts IDs within each feature group; a common permutation does not change cosine similarity.

- Student A = [0.6,0,0,1,0,1,0,1,0,1]; squared norm = 4.36.
- Developer B = [0.6,0.6,0,1,0,1,0,1,0,1]; squared norm = 4.72.
- Designer C = [0,0,0.6,0,1,0,1,0,1,1]; squared norm = 4.36.
- A·B = 4.36; cosine(A,B) = 4.36 / sqrt(4.36×4.72) = 0.9611081175.
- A·C = 1; cosine(A,C) = 1 / 4.36 = 0.2293577982.

| Rank | Career    | Rule | Cosine score |                        Final score |
| ---- | --------- | ---: | -----------: | ---------------------------------: |
| 1    | Developer |   75 |      96.1108 | 75×0.60 + 96.1108×0.40 = **83.44** |
| 2    | Designer  |    5 |      22.9358 |  5×0.60 + 22.9358×0.40 = **12.17** |

The example does not mean an 83.44% chance of becoming a successful developer. It means the encoded attributes align more closely under these configured rules.

## Roman Urdu explanation

Student apni education, skills, interests aur work preferences deta hai. System har career ki requirements ke saath in cheezon ko compare karta hai. Pehla hissa seedhay rules se points deta hai: skill kitni aati hai, interest milta hai ya nahi, aur education relevant hai ya nahi. Zaroori skill bilkul na aaye to penalty lagti hai.

Doosra hissa dono profiles ko numbers ki list, yani vectors, mein convert karta hai. Cosine similarity dekhti hai ke dono lists ka direction kitna milta hai. Phir rules ke score ka 60% aur similarity ka 40% mila kar final match score banta hai. Sab careers ko score ke mutabiq rank kar dete hain.

Is mein model train nahi hota. Database ki career knowledge aur maths use hoti hai. Ek hi input, career data aur settings dein to result dobara bhi wohi aata hai. Isay explainable hybrid recommendation system keh sakte hain. Yeh job milne ki guarantee nahi deta.

## Validation limitations

These are hand-designed matching rules. No labelled counselling dataset, fairness study or probability calibration has been completed. Catalogue completeness and self-reported proficiency affect results. Feature groups have different dimensionality, so changing the career knowledge base can affect vector norms and ranking. Versioned settings plus stored career/input/vector snapshots make such changes inspectable. Calibrated confidence in the source report remains an explicit research/validation gap.

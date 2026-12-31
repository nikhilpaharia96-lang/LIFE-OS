// Curated exercise catalogue extracted from openGym (https://github.com/DuarteSantos8/openGym)
export interface OpenGymExercise {
  id: string;
  name: string;
  bodyPart: string;
  equipment: string;
  target: string;
  secondaryMuscles: string[];
  category: string;
  description?: string;
  instructions: string[];
}

export const OPENGYM_EXERCISES: OpenGymExercise[] = [
    {
        "id":  "0025",
        "name":  "barbell bench press",
        "bodyPart":  "chest",
        "equipment":  "barbell",
        "target":  "pectorals",
        "secondaryMuscles":  [
                                 "triceps",
                                 "front delts"
                             ],
        "category":  "strength",
        "description":  "The classic flat bench press. Lower the bar to your chest and press it up to build the chest, shoulders and triceps.",
        "instructions":  [
                             "Lie flat on a bench with your feet flat on the ground and your back pressed against the bench.",
                             "Grasp the barbell with an overhand grip slightly wider than shoulder-width apart.",
                             "Lift the barbell off the rack and hold it directly above your chest with your arms fully extended.",
                             "Lower the barbell slowly towards your chest, keeping your elbows tucked in.",
                             "Pause for a moment when the barbell touches your chest.",
                             "Push the barbell back up to the starting position by extending your arms.",
                             "Repeat for the desired number of repetitions."
                         ]
    },
    {
        "id":  "0047",
        "name":  "barbell incline bench press",
        "bodyPart":  "chest",
        "equipment":  "barbell",
        "target":  "pectorals",
        "secondaryMuscles":  [
                                 "front delts",
                                 "triceps"
                             ],
        "category":  "strength",
        "description":  "A barbell press on an incline bench, favouring the upper chest and front delts.",
        "instructions":  [
                             "Set up an incline bench at a 45-degree angle.",
                             "Lie down on the bench with your feet flat on the ground.",
                             "Grasp the barbell with an overhand grip, slightly wider than shoulder-width apart.",
                             "Unrack the barbell and lower it slowly towards your chest, keeping your elbows at a 45-degree angle.",
                             "Pause for a moment at the bottom, then push the barbell back up to the starting position.",
                             "Repeat for the desired number of repetitions."
                         ]
    },
    {
        "id":  "0426",
        "name":  "dumbbell standing overhead press",
        "bodyPart":  "shoulders",
        "equipment":  "dumbbell",
        "target":  "front delts",
        "secondaryMuscles":  [
                                 "triceps",
                                 "upper back",
                                 "side delts"
                             ],
        "category":  "strength",
        "description":  "Standing, you press dumbbells from your shoulders to overhead. It builds the shoulders, triceps and trunk stability.",
        "instructions":  [
                             "Stand with your feet shoulder-width apart, holding a dumbbell in each hand at shoulder level with your palms facing forward.",
                             "Press the dumbbells upward until your arms are fully extended overhead.",
                             "Pause for a moment at the top, then slowly lower the dumbbells back down to shoulder level.",
                             "Repeat for the desired number of repetitions."
                         ]
    },
    {
        "id":  "0334",
        "name":  "dumbbell lateral raise",
        "bodyPart":  "shoulders",
        "equipment":  "dumbbell",
        "target":  "side delts",
        "secondaryMuscles":  [
                                 "traps"
                             ],
        "category":  "strength",
        "description":  "The standard standing dumbbell lateral raise. Lifting the arms out to the sides builds the side delts.",
        "instructions":  [
                             "Stand with your feet shoulder-width apart and hold a dumbbell in each hand, palms facing your body.",
                             "Keep your back straight and engage your core.",
                             "Raise your arms out to the sides until they are parallel to the floor, keeping a slight bend in your elbows.",
                             "Pause for a moment at the top, then slowly lower your arms back down to the starting position.",
                             "Repeat for the desired number of repetitions."
                         ]
    },
    {
        "id":  "0241",
        "name":  "cable triceps pushdown (v-bar)",
        "bodyPart":  "upper arms",
        "equipment":  "cable",
        "target":  "triceps",
        "secondaryMuscles":  [
                                 "forearms"
                             ],
        "category":  "strength",
        "description":  "A triceps pushdown with a v-bar on a high pulley. The angled grip lets you press hard and squeeze the triceps.",
        "instructions":  [
                             "Attach a v-bar attachment to the cable machine at the highest setting.",
                             "Stand facing the cable machine with your feet shoulder-width apart.",
                             "Grasp the v-bar with an overhand grip, palms facing down, and your hands shoulder-width apart.",
                             "Keep your elbows close to your sides and your upper arms stationary throughout the exercise.",
                             "Engage your triceps and exhale as you push the v-bar down until your arms are fully extended.",
                             "Pause for a moment at the bottom of the movement, squeezing your triceps.",
                             "Inhale as you slowly return the v-bar to the starting position, maintaining control.",
                             "Repeat for the desired number of repetitions."
                         ]
    },
    {
        "id":  "0251",
        "name":  "chest dip",
        "bodyPart":  "chest",
        "equipment":  "body weight",
        "target":  "pectorals",
        "secondaryMuscles":  [
                                 "triceps",
                                 "front delts"
                             ],
        "category":  "calisthenics",
        "description":  "A bodyweight dip with a forward lean on parallel bars. It targets the lower chest, triceps and shoulders.",
        "instructions":  [
                             "Position yourself on parallel bars with your arms fully extended and your body straight.",
                             "Lower your body by bending your elbows until your shoulders are below your elbows.",
                             "Push yourself back up to the starting position by straightening your arms.",
                             "Repeat for the desired number of repetitions."
                         ]
    },
    {
        "id":  "2330",
        "name":  "cable lat pulldown full range of motion",
        "bodyPart":  "back",
        "equipment":  "cable",
        "target":  "lats",
        "secondaryMuscles":  [
                                 "biceps",
                                 "rhomboids",
                                 "rear delts"
                             ],
        "category":  "strength",
        "description":  "A cable lat pulldown using the full range of motion. Builds the lats and upper back.",
        "instructions":  [
                             "Sit on the lat pulldown machine with your knees positioned under the pads.",
                             "Grasp the cable bar with an overhand grip, slightly wider than shoulder-width apart.",
                             "Lean back slightly and keep your chest up, maintaining a slight arch in your lower back.",
                             "Pull the bar down towards your upper chest, squeezing your shoulder blades together.",
                             "Pause for a moment at the bottom of the movement, then slowly release the bar back to the starting position.",
                             "Repeat for the desired number of repetitions."
                         ]
    },
    {
        "id":  "0027",
        "name":  "barbell bent over row",
        "bodyPart":  "back",
        "equipment":  "barbell",
        "target":  "upper back",
        "secondaryMuscles":  [
                                 "biceps",
                                 "forearms"
                             ],
        "category":  "strength",
        "description":  "A hip-hinged row pulling the bar to your lower chest. A staple for the upper back and lats.",
        "instructions":  [
                             "Stand with your feet shoulder-width apart and knees slightly bent.",
                             "Bend forward at the hips while keeping your back straight and chest up.",
                             "Grasp the barbell with an overhand grip, hands slightly wider than shoulder-width apart.",
                             "Pull the barbell towards your lower chest by retracting your shoulder blades and squeezing your back muscles.",
                             "Pause for a moment at the top, then slowly lower the barbell back to the starting position.",
                             "Repeat for the desired number of repetitions."
                         ]
    },
    {
        "id":  "1323",
        "name":  "cable rope seated row",
        "bodyPart":  "back",
        "equipment":  "cable",
        "target":  "upper back",
        "secondaryMuscles":  [
                                 "biceps",
                                 "forearms"
                             ],
        "category":  "strength",
        "description":  "A seated row with a rope attachment on a cable station. The neutral grip works the upper back, lats and biceps.",
        "instructions":  [
                             "Sit on the rowing machine with your feet flat on the footrests and knees slightly bent.",
                             "Grasp the cable ropes with an overhand grip, palms facing each other.",
                             "Keep your back straight and lean slightly forward, maintaining a slight bend in your elbows.",
                             "Pull the cable ropes towards your body, squeezing your shoulder blades together.",
                             "Pause for a moment at the peak of the movement, then slowly release the tension and return to the starting position.",
                             "Repeat for the desired number of repetitions."
                         ]
    },
    {
        "id":  "0031",
        "name":  "barbell curl",
        "bodyPart":  "upper arms",
        "equipment":  "barbell",
        "target":  "biceps",
        "secondaryMuscles":  [
                                 "forearms"
                             ],
        "category":  "strength",
        "description":  "The standard standing barbell curl. A simple and effective way to build the biceps.",
        "instructions":  [
                             "Stand up straight with your feet shoulder-width apart and hold a barbell with an underhand grip, palms facing forward.",
                             "Keep your elbows close to your torso and exhale as you curl the weights while contracting your biceps.",
                             "Continue to raise the bar until your biceps are fully contracted and the bar is at shoulder level.",
                             "Hold the contracted position for a brief pause as you squeeze your biceps.",
                             "Inhale as you slowly begin to lower the bar back to the starting position.",
                             "Repeat for the desired number of repetitions."
                         ]
    },
    {
        "id":  "0313",
        "name":  "dumbbell hammer curl",
        "bodyPart":  "upper arms",
        "equipment":  "dumbbell",
        "target":  "biceps",
        "secondaryMuscles":  [
                                 "forearms"
                             ],
        "category":  "strength",
        "description":  "The standard hammer curl with the palms facing in. It trains the brachialis, biceps and forearms.",
        "instructions":  [
                             "Stand up straight with a dumbbell in each hand, palms facing your torso.",
                             "Keep your elbows close to your torso and rotate the palms of your hands until they are facing forward.",
                             "This will be your starting position.",
                             "Now, keeping the upper arms stationary, exhale and curl the weights while contracting your biceps.",
                             "Continue to raise the weights until your biceps are fully contracted and the dumbbells are at shoulder level.",
                             "Hold the contracted position for a brief pause as you squeeze your biceps.",
                             "Then, inhale and slowly begin to lower the dumbbells back to the starting position.",
                             "Repeat for the recommended amount of repetitions."
                         ]
    },
    {
        "id":  "0043",
        "name":  "barbell full squat",
        "bodyPart":  "upper legs",
        "equipment":  "barbell",
        "target":  "quads",
        "secondaryMuscles":  [
                                 "glutes",
                                 "hamstrings",
                                 "calves",
                                 "core"
                             ],
        "category":  "strength",
        "description":  "A deep back squat with the bar across the upper back. Builds the quads, glutes and overall leg strength.",
        "instructions":  [
                             "Stand with your feet shoulder-width apart, toes slightly turned out.",
                             "Hold the barbell across your upper back, resting it on your traps or rear delts.",
                             "Engage your core and keep your chest up as you begin to lower your body down.",
                             "Bend at the knees and hips, pushing your hips back and down as if sitting into a chair.",
                             "Lower yourself until your thighs are parallel to the ground or slightly below.",
                             "Keep your knees in line with your toes and your weight in your heels.",
                             "Drive through your heels to stand back up, extending your hips and knees.",
                             "Repeat for the desired number of repetitions."
                         ]
    },
    {
        "id":  "0085",
        "name":  "barbell romanian deadlift",
        "bodyPart":  "upper legs",
        "equipment":  "barbell",
        "target":  "hamstrings",
        "secondaryMuscles":  [
                                 "glutes",
                                 "lower back"
                             ],
        "category":  "strength",
        "description":  "Hinge at the hips with the bar close to your legs to feel a hamstring stretch, then stand tall. Trains the hamstrings and glutes.",
        "instructions":  [
                             "Stand with your feet shoulder-width apart and your toes pointing forward.",
                             "Hold the barbell with an overhand grip, hands slightly wider than shoulder-width apart.",
                             "Bend at the hips, keeping your back straight and your knees slightly bent.",
                             "Lower the barbell towards the ground, keeping it close to your body.",
                             "Feel the stretch in your hamstrings as you lower the barbell.",
                             "Once you feel a stretch in your hamstrings, push your hips forward and stand up straight.",
                             "Squeeze your glutes at the top of the movement.",
                             "Lower the barbell back down to the starting position and repeat for the desired number of repetitions."
                         ]
    },
    {
        "id":  "0739",
        "name":  "sled 45° leg press",
        "bodyPart":  "upper legs",
        "equipment":  "sled machine",
        "target":  "quads",
        "secondaryMuscles":  [
                                 "glutes",
                                 "hamstrings"
                             ],
        "category":  "strength",
        "description":  "On a 45 degree sled, you press the platform away with your feet. Works the quads and glutes.",
        "instructions":  [
                             "Adjust the seat and footplate of the sled machine to a comfortable position.",
                             "Sit on the sled machine with your back against the backrest and your feet shoulder-width apart on the footplate.",
                             "Grip the handles on the sides of the seat for stability.",
                             "Push the footplate away from your body by extending your legs, keeping your heels on the footplate.",
                             "Continue pushing until your legs are almost fully extended, but without locking your knees.",
                             "Pause for a moment at the top of the movement, then slowly lower the footplate back towards your body by bending your knees.",
                             "Repeat for the desired number of repetitions."
                         ]
    },
    {
        "id":  "0585",
        "name":  "lever leg extension",
        "bodyPart":  "upper legs",
        "equipment":  "leverage machine",
        "target":  "quads",
        "secondaryMuscles":  [
                                 "hamstrings"
                             ],
        "category":  "strength",
        "description":  "Seated on a machine, you straighten your legs against a pad. A simple quad builder.",
        "instructions":  [
                             "Adjust the seat height and backrest of the machine to fit your body.",
                             "Sit on the machine with your back against the backrest and your feet on the footpad.",
                             "Grasp the handles or sidebars for stability.",
                             "Extend your legs forward by straightening your knees, lifting the weight.",
                             "Pause for a moment at the top, then slowly lower the weight back to the starting position.",
                             "Repeat for the desired number of repetitions."
                         ]
    },
    {
        "id":  "0586",
        "name":  "lever lying leg curl",
        "bodyPart":  "upper legs",
        "equipment":  "leverage machine",
        "target":  "hamstrings",
        "secondaryMuscles":  [
                                 "calves"
                             ],
        "category":  "strength",
        "description":  "Lying face down on a machine, you curl your heels toward your glutes. Isolates the hamstrings.",
        "instructions":  [
                             "Adjust the machine to fit your body and select the desired weight.",
                             "Lie face down on the machine with your legs straight and your heels against the padded lever.",
                             "Grasp the handles or the sides of the machine for stability.",
                             "Keeping your upper body stationary, exhale and curl your legs up as far as possible without lifting your hips off the pad.",
                             "Hold the contracted position for a brief pause as you squeeze your hamstrings.",
                             "Inhale and slowly lower the lever back to the starting position.",
                             "Repeat for the desired number of repetitions."
                         ]
    },
    {
        "id":  "0605",
        "name":  "lever standing calf raise",
        "bodyPart":  "lower legs",
        "equipment":  "leverage machine",
        "target":  "calves",
        "secondaryMuscles":  [
                                 "soleus",
                                 "ankle stabilizers"
                             ],
        "category":  "strength",
        "description":  "Standing with pads on your shoulders, you rise onto your toes and lower back down. Isolates the calves.",
        "instructions":  [
                             "Adjust the machine to your height and stand with your feet shoulder-width apart.",
                             "Place your shoulders under the pads and hold onto the handles for stability.",
                             "Raise your heels as high as possible by extending your ankles.",
                             "Pause for a moment at the top, then slowly lower your heels back down to the starting position.",
                             "Repeat for the desired number of repetitions."
                         ]
    },
    {
        "id":  "0662",
        "name":  "push-up",
        "bodyPart":  "chest",
        "equipment":  "body weight",
        "target":  "pectorals",
        "secondaryMuscles":  [
                                 "triceps",
                                 "front delts",
                                 "core"
                             ],
        "category":  "calisthenics",
        "description":  "The classic push-up from a high plank. Works the chest, shoulders, triceps and core in one move.",
        "instructions":  [
                             "Start in a high plank position with your hands slightly wider than shoulder-width apart and your feet together.",
                             "Engage your core and lower your body towards the ground by bending your elbows, keeping your body in a straight line.",
                             "Pause for a moment when your chest is just above the ground, then push yourself back up to the starting position by straightening your arms.",
                             "Repeat for the desired number of repetitions."
                         ]
    },
    {
        "id":  "1197",
        "name":  "squat",
        "bodyPart":  "upper legs",
        "equipment":  "body weight",
        "target":  "quads",
        "secondaryMuscles":  [
                                 "glutes",
                                 "hamstrings",
                                 "core"
                             ],
        "category":  "calisthenics",
        "description":  "The basic bodyweight squat. It trains the thighs and glutes and teaches solid lower body mechanics.",
        "instructions":  [
                             "Stand with your feet about shoulder width apart and toes slightly out.",
                             "Push your hips back and bend your knees to lower down.",
                             "Go as deep as you can while keeping your heels down and chest up.",
                             "Drive through your feet to stand back up.",
                             "Keep your knees tracking over your toes."
                         ]
    },
    {
        "id":  "3381",
        "name":  "inverted row under table",
        "bodyPart":  "back",
        "equipment":  "body weight",
        "target":  "upper back",
        "secondaryMuscles":  [
                                 "lats",
                                 "biceps",
                                 "rhomboids",
                                 "rear delts",
                                 "core"
                             ],
        "category":  "calisthenics",
        "description":  "Pull your chest up to the underside of a sturdy table to train the back and arms using your own weight.",
        "instructions":  [
                             "Lie under a sturdy table and grip the edge with both hands.",
                             "Extend your legs with heels on the floor and body in a straight line.",
                             "Pull your chest toward the table edge, squeezing your shoulder blades.",
                             "Lower with control until your arms are straight.",
                             "Keep your hips up the whole time."
                         ]
    },
    {
        "id":  "2471",
        "name":  "glute bridge two legs on floor",
        "bodyPart":  "upper legs",
        "equipment":  "body weight",
        "target":  "glutes",
        "secondaryMuscles":  [
                                 "hamstrings",
                                 "core",
                                 "lower back"
                             ],
        "category":  "calisthenics",
        "description":  "A floor bridge with both feet down that strengthens the glutes and hamstrings.",
        "instructions":  [
                             "Lie on your back with your knees bent and feet flat.",
                             "Place your arms by your sides.",
                             "Push through your heels to lift your hips.",
                             "Make a straight line from shoulders to knees.",
                             "Squeeze your glutes at the top.",
                             "Lower slowly and repeat."
                         ]
    },
    {
        "id":  "0463",
        "name":  "front plank",
        "bodyPart":  "waist",
        "equipment":  "body weight",
        "target":  "abs",
        "secondaryMuscles":  [
                                 "core",
                                 "front delts",
                                 "glutes"
                             ],
        "category":  "isometric",
        "description":  "The classic forearm plank. Holding a straight line from head to heels builds core endurance and stability.",
        "instructions":  [
                             "Lie face down and prop yourself on your forearms, elbows under your shoulders.",
                             "Lift your hips and knees off the floor, resting on your toes.",
                             "Keep your body in a straight line from head to heels.",
                             "Squeeze your abs and glutes.",
                             "Hold for 20-60 seconds while breathing steadily.",
                             "Don\u0027t let your hips sag or pike up."
                         ]
    },
    {
        "id":  "2921",
        "name":  "pike push up",
        "bodyPart":  "shoulders",
        "equipment":  "body weight",
        "target":  "front delts",
        "secondaryMuscles":  [
                                 "triceps",
                                 "upper chest",
                                 "core",
                                 "side delts"
                             ],
        "category":  "calisthenics",
        "description":  "A push-up with hips lifted high so you press more overhead. It builds shoulder strength using only your body weight.",
        "instructions":  [
                             "Start in a push-up position, then walk your feet in and lift your hips into an inverted V.",
                             "Keep your arms and back straight.",
                             "Bend your elbows and lower the top of your head toward the floor.",
                             "Press back up until your arms are straight.",
                             "Keep your core tight throughout."
                         ]
    },
    {
        "id":  "0781",
        "name":  "split squat",
        "bodyPart":  "upper legs",
        "equipment":  "body weight",
        "target":  "quads",
        "secondaryMuscles":  [
                                 "glutes",
                                 "hamstrings",
                                 "calves"
                             ],
        "category":  "calisthenics",
        "description":  "A staggered-stance squat where the back leg stays put. It works the quads and glutes one side at a time.",
        "instructions":  [
                             "Stand in a long stride with one foot forward and the other back.",
                             "Keep your torso upright and core tight.",
                             "Bend both knees and lower until the back knee hovers just above the floor.",
                             "Press through the front heel to stand back up.",
                             "Finish all reps, then switch legs."
                         ]
    },
    {
        "id":  "0815",
        "name":  "triceps dips floor",
        "bodyPart":  "upper arms",
        "equipment":  "body weight",
        "target":  "triceps",
        "secondaryMuscles":  [
                                 "chest",
                                 "front delts"
                             ],
        "category":  "calisthenics",
        "description":  "A triceps dip with the hands on a chair behind you and the body lowered toward the floor. It builds the triceps and shoulders.",
        "instructions":  [
                             "Sit on the edge of a chair or bench with your hands next to your hips, fingers pointing forward.",
                             "Slide your butt off the front of the chair with your legs extended in front of you.",
                             "Straighten your arms, keeping a little bend in your elbows to keep tension on your triceps and off your elbow joints.",
                             "Slowly bend your elbows to lower your body toward the floor until your elbows are at about a 90-degree angle.",
                             "Once you reach the bottom of the movement, press down into the chair to straighten your elbows, returning to the starting position.",
                             "Repeat for the desired number of repetitions."
                         ]
    },
    {
        "id":  "0726",
        "name":  "single leg bridge",
        "bodyPart":  "upper legs",
        "equipment":  "body weight",
        "target":  "glutes",
        "secondaryMuscles":  [
                                 "hamstrings",
                                 "core"
                             ],
        "category":  "calisthenics",
        "description":  "A glute bridge on one leg. It builds glute strength and hip stability.",
        "instructions":  [
                             "Lie on your back with knees bent.",
                             "Extend one leg straight.",
                             "Drive through the planted heel and lift your hips.",
                             "Squeeze your glute at the top.",
                             "Lower with control.",
                             "Finish reps, then switch legs."
                         ]
    },
    {
        "id":  "0715",
        "name":  "side plank",
        "bodyPart":  "waist",
        "equipment":  "body weight",
        "target":  "obliques",
        "secondaryMuscles":  [
                                 "abdominals",
                                 "glutes",
                                 "front delts"
                             ],
        "category":  "isometric",
        "description":  "A sideways plank balanced on one forearm. It builds strength in the obliques and the muscles that stabilise your trunk.",
        "instructions":  [
                             "Lie on your side with your elbow under your shoulder and legs stacked.",
                             "Lift your hips so your body forms a straight line from head to feet.",
                             "Keep your hips high and your neck neutral.",
                             "Hold for 20-45 seconds.",
                             "Lower with control and switch sides.",
                             "Don\u0027t let your hips drop or roll forward."
                         ]
    },
    {
        "id":  "1760",
        "name":  "dumbbell goblet squat",
        "bodyPart":  "upper legs",
        "equipment":  "dumbbell",
        "target":  "quads",
        "secondaryMuscles":  [
                                 "glutes",
                                 "hamstrings",
                                 "calves"
                             ],
        "category":  "strength",
        "description":  "A squat holding one dumbbell at your chest. Trains the quads and glutes while keeping your torso upright.",
        "instructions":  [
                             "Stand with your feet shoulder-width apart, holding a dumbbell vertically against your chest with both hands.",
                             "Keeping your chest up and core engaged, lower your body down into a squat position by pushing your hips back and bending your knees.",
                             "Continue lowering until your thighs are parallel to the ground, or as low as you can comfortably go.",
                             "Pause for a moment at the bottom, then push through your heels to return to the starting position.",
                             "Repeat for the desired number of repetitions."
                         ]
    },
    {
        "id":  "2982",
        "name":  "dumbbell alternating floor press",
        "bodyPart":  "chest",
        "equipment":  "dumbbell",
        "target":  "pectorals",
        "secondaryMuscles":  [
                                 "triceps",
                                 "front delts",
                                 "upper chest",
                                 "core"
                             ],
        "category":  "strength",
        "description":  "A floor press where you press one dumbbell at a time. It trains the chest and triceps with a limited range for the shoulders.",
        "instructions":  [
                             "Lie on the floor with a dumbbell in each hand and knees bent.",
                             "Press both dumbbells up over your chest.",
                             "Lower one dumbbell until your upper arm touches the floor.",
                             "Press it back up and lower the other side.",
                             "Keep alternating."
                         ]
    },
    {
        "id":  "0293",
        "name":  "dumbbell bent over row",
        "bodyPart":  "back",
        "equipment":  "dumbbell",
        "target":  "upper back",
        "secondaryMuscles":  [
                                 "biceps",
                                 "forearms"
                             ],
        "category":  "strength",
        "description":  "A two-arm dumbbell row done bent over. You pull the weights to the chest to build the upper back.",
        "instructions":  [
                             "Stand with your feet shoulder-width apart, knees slightly bent, and hold a dumbbell in each hand with your palms facing your body.",
                             "Bend forward at the hips, keeping your back straight and your core engaged.",
                             "Let your arms hang straight down towards the floor, with your elbows slightly bent.",
                             "Pull the dumbbells up towards your chest, squeezing your shoulder blades together.",
                             "Pause for a moment at the top, then slowly lower the dumbbells back down to the starting position.",
                             "Repeat for the desired number of repetitions."
                         ]
    },
    {
        "id":  "0294",
        "name":  "dumbbell biceps curl",
        "bodyPart":  "upper arms",
        "equipment":  "dumbbell",
        "target":  "biceps",
        "secondaryMuscles":  [
                                 "forearms"
                             ],
        "category":  "strength",
        "description":  "The standard standing dumbbell biceps curl. You curl both weights up while keeping the upper arms still.",
        "instructions":  [
                             "Stand up straight with a dumbbell in each hand, palms facing forward and arms fully extended.",
                             "Keeping your upper arms stationary, exhale and curl the weights while contracting your biceps.",
                             "Continue to raise the weights until your biceps are fully contracted and the dumbbells are at shoulder level.",
                             "Hold the contracted position for a brief pause as you squeeze your biceps.",
                             "Inhale and slowly begin to lower the dumbbells back to the starting position.",
                             "Repeat for the desired number of repetitions."
                         ]
    },
    {
        "id":  "1459",
        "name":  "dumbbell romanian deadlift",
        "bodyPart":  "upper legs",
        "equipment":  "dumbbell",
        "target":  "hamstrings",
        "secondaryMuscles":  [
                                 "glutes",
                                 "lower back"
                             ],
        "category":  "strength",
        "description":  "A hip hinge with dumbbells that lowers them down the legs while your back stays flat. It trains the hamstrings and glutes.",
        "instructions":  [
                             "Stand with your feet shoulder-width apart, holding a dumbbell in each hand with an overhand grip.",
                             "Keeping your back straight and your core engaged, hinge at the hips and lower the dumbbells towards the ground, allowing your knees to bend slightly.",
                             "Lower the dumbbells until you feel a stretch in your hamstrings, then push through your heels and engage your glutes to return to the starting position.",
                             "Repeat for the desired number of repetitions."
                         ]
    },
    {
        "id":  "2960",
        "name":  "dumbbell split squat",
        "bodyPart":  "upper legs",
        "equipment":  "dumbbell",
        "target":  "quads",
        "secondaryMuscles":  [
                                 "glutes",
                                 "hamstrings",
                                 "adductors",
                                 "core"
                             ],
        "category":  "strength",
        "description":  "A stationary lunge with dumbbells at your sides. It strengthens one leg at a time, mainly the quads and glutes.",
        "instructions":  [
                             "Hold a dumbbell in each hand and take a long stance, one foot forward.",
                             "Keep your torso upright.",
                             "Lower your back knee toward the floor.",
                             "Push through your front heel to stand.",
                             "Finish the reps, then switch legs."
                         ]
    },
    {
        "id":  "4742",
        "name":  "dumbbell hip thrust",
        "bodyPart":  "upper legs",
        "equipment":  "dumbbell",
        "target":  "glutes",
        "secondaryMuscles":  [
                                 "hamstrings",
                                 "quadriceps",
                                 "core"
                             ],
        "category":  "strength",
        "description":  "A hip thrust with a dumbbell across your hips. It is a direct way to build the glutes.",
        "instructions":  [
                             "Sit on the floor with your upper back against a bench and a dumbbell across your hips.",
                             "Plant your feet hip-width apart, knees bent.",
                             "Drive through your heels and lift your hips until your torso is level.",
                             "Squeeze your glutes at the top with your chin tucked.",
                             "Lower your hips under control."
                         ]
    },
    {
        "id":  "1004",
        "name":  "band squat",
        "bodyPart":  "upper legs",
        "equipment":  "band",
        "target":  "quads",
        "secondaryMuscles":  [
                                 "glutes",
                                 "hamstrings",
                                 "calves"
                             ],
        "category":  "strength",
        "description":  "A squat with a band above the knees. It trains the glutes and thighs.",
        "instructions":  [
                             "Stand with your feet shoulder-width apart, with the band placed just above your knees.",
                             "Keeping your chest up and core engaged, push your hips back and bend your knees to lower into a squat position.",
                             "Make sure your knees are tracking over your toes and your weight is in your heels.",
                             "Pause for a moment at the bottom, then push through your heels to return to the starting position.",
                             "Repeat for the desired number of repetitions."
                         ]
    },
    {
        "id":  "0915",
        "name":  "band push up",
        "bodyPart":  "chest",
        "equipment":  "band",
        "target":  "pectorals",
        "secondaryMuscles":  [
                                 "triceps",
                                 "front delts",
                                 "core"
                             ],
        "category":  "strength",
        "description":  "A push up with a band across your back for extra resistance. It strengthens the chest and triceps.",
        "instructions":  [
                             "Loop the band across your upper back, holding the ends under your palms.",
                             "Set up in a high plank.",
                             "Lower your chest toward the floor.",
                             "Press back up against the band.",
                             "Keep your body in a straight line."
                         ]
    },
    {
        "id":  "3896",
        "name":  "band seated row",
        "bodyPart":  "back",
        "equipment":  "band",
        "target":  "upper back",
        "secondaryMuscles":  [
                                 "lats",
                                 "rhomboids",
                                 "biceps",
                                 "rear delts"
                             ],
        "category":  "strength",
        "description":  "A seated row with a band that works the mid back and lats.",
        "instructions":  [
                             "Sit on the floor with your legs extended and loop a band around your feet.",
                             "Hold the ends with your arms extended.",
                             "Sit tall with your chest up.",
                             "Pull your elbows back and squeeze your shoulder blades together.",
                             "Slowly extend your arms.",
                             "Keep your shoulders away from your ears."
                         ]
    },
    {
        "id":  "0997",
        "name":  "band shoulder press",
        "bodyPart":  "shoulders",
        "equipment":  "band",
        "target":  "front delts",
        "secondaryMuscles":  [
                                 "triceps",
                                 "upper back",
                                 "side delts"
                             ],
        "category":  "strength",
        "description":  "A shoulder press with a band under the feet. It builds the shoulders and triceps.",
        "instructions":  [
                             "Stand with your feet shoulder-width apart and place the band under your feet.",
                             "Hold the band with your palms facing forward and raise your hands to shoulder height, elbows bent.",
                             "Press the band overhead, fully extending your arms.",
                             "Pause for a moment at the top, then slowly lower the band back to shoulder height.",
                             "Repeat for the desired number of repetitions."
                         ]
    },
    {
        "id":  "4063",
        "name":  "band biceps curl",
        "bodyPart":  "upper arms",
        "equipment":  "band",
        "target":  "biceps",
        "secondaryMuscles":  [
                                 "brachialis",
                                 "forearms"
                             ],
        "category":  "strength",
        "description":  "Standing curl using a band under your feet. It builds the biceps with rising tension.",
        "instructions":  [
                             "Stand on the band and hold the ends with palms forward.",
                             "Keep your elbows at your sides.",
                             "Curl your hands up toward your shoulders.",
                             "Squeeze your biceps at the top.",
                             "Lower slowly without swinging."
                         ]
    },
    {
        "id":  "4618",
        "name":  "band deadlift",
        "bodyPart":  "upper legs",
        "equipment":  "band",
        "target":  "glutes",
        "secondaryMuscles":  [
                                 "hamstrings",
                                 "lower back",
                                 "core",
                                 "grip muscles"
                             ],
        "category":  "strength",
        "description":  "A hip hinge using a band under your feet for rising tension, working the glutes and hamstrings.",
        "instructions":  [
                             "Stand on the band with feet hip-width apart and grab it with both hands.",
                             "Hinge at the hips with a flat back and slightly bent knees.",
                             "Lower your hands along your legs until you feel a hamstring stretch.",
                             "Drive your hips forward to stand tall and squeeze your glutes.",
                             "Keep the band close to your body."
                         ]
    },
    {
        "id":  "0909",
        "name":  "band lunges",
        "bodyPart":  "upper legs",
        "equipment":  "band",
        "target":  "glutes",
        "secondaryMuscles":  [
                                 "quadriceps",
                                 "hamstrings",
                                 "calves"
                             ],
        "category":  "strength",
        "description":  "Lunges with band resistance. They build the quads and glutes with extra tension.",
        "instructions":  [
                             "Stand on the band with the ends held at your shoulders.",
                             "Step forward into a long stride.",
                             "Lower your back knee toward the floor.",
                             "Press through the front heel to return.",
                             "Alternate legs."
                         ]
    },
    {
        "id":  "0905",
        "name":  "band kneeling pulldown",
        "bodyPart":  "back",
        "equipment":  "band",
        "target":  "lats",
        "secondaryMuscles":  [
                                 "biceps",
                                 "rhomboids",
                                 "core"
                             ],
        "category":  "strength",
        "description":  "A kneeling pulldown with a band anchored overhead. It trains the lats and mid-back.",
        "instructions":  [
                             "Anchor the band high and kneel facing it.",
                             "Grab the ends with arms extended up.",
                             "Pull your elbows down toward your ribs.",
                             "Squeeze your shoulder blades together.",
                             "Return slowly with control."
                         ]
    },
    {
        "id":  "1503",
        "name":  "band pull apart",
        "bodyPart":  "back",
        "equipment":  "band",
        "target":  "upper back",
        "secondaryMuscles":  [
                                 "rear delts",
                                 "rhomboids",
                                 "trapezius",
                                 "rotator cuff"
                             ],
        "category":  "strength",
        "description":  "A simple band move pulling the arms apart in front of you. It strengthens the upper back and rear shoulders and helps posture.",
        "instructions":  [
                             "Hold a band in front of you at shoulder height with your arms straight.",
                             "Keep your ribs down and your shoulders away from your ears.",
                             "Pull the band apart by moving your hands out to the sides.",
                             "Squeeze your shoulder blades together at the end.",
                             "Return slowly with control."
                         ]
    },
    {
        "id":  "4143",
        "name":  "band triceps kickback",
        "bodyPart":  "upper arms",
        "equipment":  "band",
        "target":  "triceps",
        "secondaryMuscles":  [
                                 "front delts",
                                 "forearms"
                             ],
        "category":  "strength",
        "description":  "A kickback with a band for the back of the arm.",
        "instructions":  [
                             "Stand on the band and hinge forward holding the other end.",
                             "Pin your upper arm to your side.",
                             "Extend your elbow straight back.",
                             "Squeeze your triceps.",
                             "Return slowly, then switch arms."
                         ]
    },
    {
        "id":  "3387",
        "name":  "dips between chairs",
        "bodyPart":  "upper arms",
        "equipment":  "body weight",
        "target":  "triceps",
        "secondaryMuscles":  [
                                 "chest",
                                 "front delts",
                                 "upper chest"
                             ],
        "category":  "calisthenics",
        "description":  "Bodyweight dips using two sturdy chairs, working the triceps and chest.",
        "instructions":  [
                             "Place two sturdy chairs facing each other and brace them against a wall.",
                             "Grip the seats, lift your body and straighten your arms.",
                             "Lower yourself by bending your elbows until your upper arms are about parallel to the floor.",
                             "Keep your elbows pointing back and your chest up.",
                             "Press up to straight arms.",
                             "Make sure the chairs cannot slide."
                         ]
    }
];


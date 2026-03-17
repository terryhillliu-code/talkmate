import { Challenge } from '@/lib/types';

export const challenges: Challenge[] = [
  // ============ Level 1 - 日常表达（简单的一句话）============
  {
    id: 'thirsty',
    title: '想喝水',
    scenario: '你在家写作业，觉得口渴了。妈妈在厨房忙。你想让妈妈帮你倒杯水，你会怎么说？',
    category: 'daily',
    difficulty: 1,
    hint: '想想：你要跟谁说？你想要什么？加个"请"字会更礼貌哦。',
    exampleAnswer: '妈妈，我口渴了，能帮我倒杯水吗？',
  },
  {
    id: 'canteen',
    title: '食堂加菜',
    scenario: '在学校食堂打饭，你很喜欢今天的青菜，想请阿姨多给你一点。你会怎么说？',
    category: 'school',
    difficulty: 1,
    hint: '先说你想加什么菜，再礼貌地请阿姨帮忙。',
    exampleAnswer: '阿姨，今天的青菜很好吃，能多给我一点吗？谢谢！',
  },
  {
    id: 'lost-item',
    title: '找不到水杯',
    scenario: '你的水杯不见了，找了半天没找到。你想让爸爸帮你一起找，你会怎么说？',
    category: 'daily',
    difficulty: 1,
    hint: '说清楚两件事：什么东西不见了？你需要什么帮助？',
    exampleAnswer: '爸爸，我的水杯不见了，你看到没有？能帮我一起找找吗？',
  },
  {
    id: 'weekend-activity',
    title: '周末干了什么',
    scenario: '周一上学，同桌问你周末干了什么。你周末去公园玩了，你会怎么说？',
    category: 'social',
    difficulty: 1,
    hint: '可以简单说说去了哪里、和谁去的、做了什么。',
    exampleAnswer: '我周末和妈妈去公园了，我们骑了自行车，还吃了冰淇淋，可好玩了！',
  },
  {
    id: 'bookstore',
    title: '想去书店',
    scenario: '你听说附近新开了一家书店，想去看看。你会怎么跟妈妈说？',
    category: 'daily',
    difficulty: 1,
    hint: '告诉妈妈你想去哪里、想做什么，可以问问她有没有时间陪你。',
    exampleAnswer: '妈妈，听说附近新开了一家书店，我想去看看，你有时间陪我去吗？',
  },

  // ============ Level 2 - 说清楚一件事（需要有顺序或细节）============
  {
    id: 'favorite-game',
    title: '介绍喜欢的游戏',
    scenario: '你有一个特别喜欢的游戏（可以是手机游戏、桌游、或者操场上的游戏）。朋友没玩过，你来给他介绍一下怎么玩。',
    category: 'daily',
    difficulty: 2,
    hint: '可以这样说：游戏叫什么名字？要几个人玩？规则是什么？怎么算赢？',
    exampleAnswer: '我最喜欢玩飞行棋。它要两到四个人玩，每人选一种颜色的飞机，掷骰子走步数。谁的四架飞机先飞到终点，谁就赢了。',
  },
  {
    id: 'school-event',
    title: '学校发生的事',
    scenario: '放学回家，妈妈问你今天学校有没有发生什么有趣的事。选一件今天或最近的事，说说发生了什么。',
    category: 'school',
    difficulty: 2,
    hint: '说说：什么时候发生的？谁参与了？事情的经过是什么？结果怎么样？',
    exampleAnswer: '今天体育课我们进行了接力比赛。我们组一开始落后了，但最后一棒小明跑得特别快，最后我们追上了，得了第二名！大家都很开心。',
  },
  {
    id: 'best-friend',
    title: '描述好朋友',
    scenario: '你的好朋友是什么样的？他/她有什么特点？为什么你们能成为好朋友？',
    category: 'social',
    difficulty: 2,
    hint: '可以从这几方面说：他长什么样？他是什么性格？你们平时一起做什么？',
    exampleAnswer: '我的好朋友叫小华，他个子不高，戴着眼镜，特别爱笑。他数学很好，经常帮我讲题。我们放学一起走，有时候还一起打游戏。',
  },
  {
    id: 'housework',
    title: '做家务的过程',
    scenario: '你会做哪些家务？选一个你会做的，说说你是怎么做的，一步一步说清楚。',
    category: 'daily',
    difficulty: 2,
    hint: '用"先...然后...最后..."来说，这样更有条理。',
    exampleAnswer: '我会洗碗。先把碗里的剩饭倒掉，然后用洗洁精和洗碗布把碗擦一遍，再用清水冲干净，最后把碗放进碗架里沥干。',
  },
  {
    id: 'street-story',
    title: '路上的趣事',
    scenario: '放学路上，你看到过什么有意思的事吗？选一件事说说看。',
    category: 'daily',
    difficulty: 2,
    hint: '说说：你在哪里看到的？看到了什么？为什么觉得有意思？',
    exampleAnswer: '今天放学路上，我看到一只小猫爬到树上去了，怎么也下不来。后来来了一个叔叔，搬了梯子把它救下来了。那只猫下来的时候一直发抖，好可怜。',
  },

  // ============ Level 3 - 表达观点（需要说明理由）============
  {
    id: 'homework-amount',
    title: '作业多少的看法',
    scenario: '你觉得作业多是好还是少好？说说你的想法和理由。',
    category: 'school',
    difficulty: 3,
    hint: '先说出你的看法，然后用"因为..."来说理由。也可以说"不过..."来补充。',
    exampleAnswer: '我觉得作业适中最好。因为作业太少的话，学过的东西容易忘；但作业太多也不行，就没时间玩了，会压力很大。所以我觉得老师布置作业要适度。',
  },
  {
    id: 'superpower',
    title: '想要的超能力',
    scenario: '如果可以拥有一种超能力，你最想要什么？为什么想要这个？',
    category: 'daily',
    difficulty: 3,
    hint: '可以说说：这个超能力能做什么？你为什么要这个？有了它你会用来做什么？',
    exampleAnswer: '如果能有超能力，我想要瞬间移动。因为我可以在任何地方瞬间到家，不用再花时间坐车。我可以放学马上到家，周末想去哪就去哪，太方便了！',
  },
  {
    id: 'favorite-subject',
    title: '喜欢的课程',
    scenario: '学校里那么多课，你最喜欢哪一门？为什么？',
    category: 'school',
    difficulty: 3,
    hint: '说出你喜欢的课，然后解释原因。是因为老师好？还是课有趣？还是你有天赋？',
    exampleAnswer: '我最喜欢科学课。因为老师会做很多实验，比如上次我们用醋和小苏打做了一个小火山，特别神奇！而且科学课能学到很多我不知道的东西。',
  },
  {
    id: 'weekend-choice',
    title: '周末的选择',
    scenario: '周末只有一天休息时间，你只能选择做一件事：去游乐场、在家看电影、还是去图书馆？你会选什么？为什么？',
    category: 'daily',
    difficulty: 3,
    hint: '先做出选择，然后说出理由。也可以说说其他选项为什么不选。',
    exampleAnswer: '我会选择去图书馆。因为游乐场人太多了，很累；在家看电影虽然轻松，但有点浪费周末。去图书馆的话，我可以找喜欢的书安安静静地看，还很有收获。',
  },
  {
    id: 'friend-definition',
    title: '好朋友的定义',
    scenario: '你觉得什么样的人算好朋友？好朋友应该是什么样的？',
    category: 'emotion',
    difficulty: 3,
    hint: '可以说说好朋友应该具备什么品质，或者好朋友会为你做什么事。',
    exampleAnswer: '我觉得好朋友应该互相信任、互相帮助。真正的好朋友不是只陪你玩的人，而是在你有困难的时候愿意帮你的人。比如我摔倒了他会扶我，我被欺负了他会帮我说话。',
  },
];

// 按难度获取挑战
export function getChallengesByDifficulty(difficulty: 1 | 2 | 3): Challenge[] {
  return challenges.filter((c) => c.difficulty === difficulty);
}

// 按分类获取挑战
export function getChallengesByCategory(category: Challenge['category']): Challenge[] {
  return challenges.filter((c) => c.category === category);
}

// 按 ID 获取挑战
export function getChallengeById(id: string): Challenge | undefined {
  return challenges.find((c) => c.id === id);
}
import { median } from "@/src/domain/metrics";
import type { Role } from "@/src/domain/types";

export type RuleId = "AR01" | "AR02" | "AR03" | "AR04" | "AR05" | "AR06" | "AR07" | "AR08" | "AR09" | "AR10";
export type StudyCardId = "SC01" | "SC02" | "SC03" | "SC04" | "SC05" | "SC06" | "SC07" | "SC08";

export type FocusOption = {
  id: string;
  title: string;
  generic: boolean;
  reason: string;
  metricId: string;
  contentId: StudyCardId;
};

export type RuleFinding = {
  id: string;
  ruleId: RuleId;
  family: string;
  title: string;
  observation: string;
  limitation: string;
  metricId: string;
  version: string;
  evidence: { currentValues: number[]; previousValues: number[]; currentCount: number; previousCount: number };
  focusOption?: FocusOption;
};

export type RuleDefinition = {
  id: RuleId;
  status: "disabled" | "demo-only" | "approved";
  roles: Role[];
  family: string;
  metricIds: string[];
  suppression: string[];
};

export type StudyCard = {
  id: StudyCardId;
  version: string;
  status: "disabled" | "draft-demo" | "approved";
  title: string;
  roles: Role[];
  generic: boolean;
  explanation: string;
  activity: string;
  tracks: string;
  cannotInfer: string;
};

export type Registry = {
  configurationVersion: string;
  rules: RuleDefinition[];
  studyCards: StudyCard[];
};

export type RuleInput = {
  mode: "demo" | "live";
  role: Role;
  currentFarm: number[];
  previousFarm: number[];
};

const cardData: Omit<StudyCard, "status">[] = [
  { id: "SC01", version: "content-v1", title: "Erken koridor/minyon CS değerini gözden geçir", roles: ["top", "mid", "bot"], generic: false, explanation: "Onuncu dakikadaki koridor/minyon CS değerini kendi maçlarının bağlamında incele.", activity: "Daha düşük koridor/minyon CS değerine sahip bir maçı çevresindeki bağlamla karşılaştır.", tracks: "Uygun maçlarda onuncu dakika koridor/minyon CS değeri.", cannotInfer: "Uygulama kaçırılan son vuruşları, kaynakların neden kullanılamadığını veya daha fazla koridor/minyon CS değerinin doğru karar olup olmadığını doğrulayamaz." },
  { id: "SC02", version: "content-v1", title: "Koridor/minyon CS tutarlılığını incele", roles: ["top", "mid", "bot"], generic: false, explanation: "Erken koridor/minyon CS sonuçları farklı olan iki maçı karşılaştır.", activity: "Her düşük değerin aynı nedene sahip olduğunu varsaymadan bir bağlam sorusu belirle.", tracks: "Geçerli koridor/minyon CS değerlerinin dağılımı ve MAD değeri.", cannotInfer: "Daha dar bir değişim aralığı otomatik olarak daha iyi oyun anlamına gelmez." },
  { id: "SC03", version: "content-v1", title: "Erken orman ekonomini gözden geçir", roles: ["jungle"], generic: false, explanation: "Erken orman ekonomisini gözlemlenen ölçümler birlikteyken incele.", activity: "Bir maçta erken farmı, altını ve deneyimi karşılaştır.", tracks: "Onaylanmış erken orman ekonomisi gözlemleri.", cannotInfer: "Uygulama rota verimliliğini, baskın fırsatını veya en iyi rotayı doğrulayamaz." },
  { id: "SC04", version: "content-v1", title: "Erken ölümlerini gözden geçir", roles: ["top", "jungle", "mid", "bot", "support"], generic: true, explanation: "Kayıtlı ölüm zamanlarını bir inceleme yardımcısı olarak kullan.", activity: "Erken bir olayı aç ve o anda hangi bilgilere ve seçeneklere sahip olduğunu sor.", tracks: "On dakikadan önce doğrulanmış ölümü bulunan maçlar.", cannotInfer: "Uygulama ölümün nedenini, önlenebilir olup olmadığını veya maç sonucuna etkisini doğrulayamaz." },
  { id: "SC05", version: "content-v1", title: "Görüş etkinliğini gözden geçir", roles: ["top", "jungle", "mid", "bot", "support"], generic: true, explanation: "Adlandırılmış görüş etkinliğini rol ve süre bağlamıyla incele.", activity: "Görüş alışkanlığının incelemek istediğin bir yönünü seç.", tracks: "Totem veya görüş skoru gibi adlandırılmış etkinlik ölçümleri.", cannotInfer: "Uygulama belirli bir totemin faydasını veya güvenliğini doğrulayamaz." },
  { id: "SC06", version: "content-v1", title: "Olay listesini inceleme yardımcısı olarak kullan", roles: ["top", "jungle", "mid", "bot", "support"], generic: true, explanation: "İncelemeye değer bir anı bulmak için desteklenen zaman damgalarını kullan.", activity: "Bir anın çevresindeki kayıtlı olayları aç ve suçlayıcı yorumlardan kaçın.", tracks: "Kayıtlı olay zamanları ve desteklenen olay türleri.", cannotInfer: "Uygulama konumu, niyeti, iletişimi veya nedenselliği doğrulayamaz." },
  { id: "SC07", version: "content-v1", title: "Başlangıç bazını anla", roles: ["top", "jungle", "mid", "bot", "support"], generic: true, explanation: "Dondurulmuş odak bazının Güncel formdan nasıl ayrıldığını öğren.", activity: "Sabit başlangıç değerini hareketli güncel pencereyle karşılaştır.", tracks: "Seçim sonrasındaki dondurulmuş baz ve uygun maçlar.", cannotInfer: "Uygulama çalışma etkinliğinin değişime neden olduğunu doğrulayamaz." },
  { id: "SC08", version: "content-v1", title: "Sınırlı veriden öğren", roles: ["top", "jungle", "mid", "bot", "support"], generic: true, explanation: "Trend uydurmadan mevcut verileri incele.", activity: "Anlamak için temel bir alan seç veya daha fazla veri oluştuğunda geri dön.", tracks: "Mevcut gözlemler ve kapsam.", cannotInfer: "Seyrek geçmiş istikrarlı bir kişisel trend oluşturamaz." },
];

export function createRegistry(mode: "demo" | "live"): Registry {
  const status = mode === "demo" ? "demo-only" : "disabled";
  const cardStatus = mode === "demo" ? "draft-demo" : "disabled";
  return {
    configurationVersion: mode === "demo" ? "demo-v1" : "live-unvalidated-v1",
    rules: [
      { id: "AR01", status, roles: ["top", "mid", "bot"], family: "economy", metricIds: ["M01.lane-farm"], suppression: ["sample-threshold-unvalidated", "compatibility-unvalidated"] },
      { id: "AR02", status, roles: ["top", "mid", "bot"], family: "economy", metricIds: ["M01.lane-farm"], suppression: ["spread-threshold-unvalidated"] },
      { id: "AR03", status, roles: ["jungle"], family: "jungle-economy", metricIds: ["M03.jungle-economy"], suppression: ["jungle-source-contract-unvalidated"] },
      { id: "AR04", status, roles: ["top", "jungle", "mid", "bot", "support"], family: "deaths", metricIds: ["M04.early-death"], suppression: ["recurrence-unvalidated"] },
      { id: "AR05", status, roles: ["top", "jungle", "mid", "bot", "support"], family: "death-events", metricIds: ["M05.death-events"], suppression: ["content-review-pending"] },
      { id: "AR06", status, roles: ["top", "jungle", "mid", "bot", "support"], family: "vision", metricIds: ["M06.vision"], suppression: ["role-compatibility-unvalidated"] },
      { id: "AR07", status, roles: ["top", "jungle", "mid", "bot", "support"], family: "descriptive", metricIds: ["M01.lane-farm"], suppression: ["descriptive-only"] },
      { id: "AR08", status, roles: ["top", "jungle", "mid", "bot", "support"], family: "combat", metricIds: ["M07.kill-participation", "M08.damage-share"], suppression: ["target-unvalidated"] },
      { id: "AR09", status, roles: ["top", "jungle", "mid", "bot", "support"], family: "focus", metricIds: ["M01.lane-farm"], suppression: ["baseline-compatibility-unvalidated"] },
      { id: "AR10", status, roles: ["top", "jungle", "mid", "bot", "support"], family: "coverage", metricIds: [], suppression: ["insufficient-or-restricted-comparison"] },
    ],
    studyCards: cardData.map((card) => ({ ...card, status: cardStatus })),
  };
}

export function evaluateRules(input: RuleInput): RuleFinding[] {
  if (input.mode !== "demo" || !["top", "mid", "bot"].includes(input.role)) return [];
  if (input.currentFarm.length < 2 || input.previousFarm.length < 2) return [];
  const current = median(input.currentFarm);
  const previous = median(input.previousFarm);
  if (current === undefined || previous === undefined || current - previous > -5) return [];
  return [{
    id: "AR01:synthetic",
    ruleId: "AR01",
    family: "economy",
    title: "Erken koridor/minyon CS değerini gözden geçir",
    observation: `On dakikalık koridor/minyon CS medyanın önceki maçlarda ${previous} CS iken bu maçlarda ${current} CS oldu.`,
    limitation: "Bu yalnızca farm farkını gösterir; nedenini göstermez.",
    metricId: "M01.lane-farm",
    version: "rules-demo-v1",
    evidence: { currentValues: input.currentFarm, previousValues: input.previousFarm, currentCount: input.currentFarm.length, previousCount: input.previousFarm.length },
    focusOption: {
      id: "AR01:synthetic:SC01",
      title: "Erken koridor/minyon CS değerini gözden geçir",
      generic: false,
      reason: "Sentetik demo kuralı bir erken farm karşılaştırması ortaya çıkardı.",
      metricId: "M01.lane-farm",
      contentId: "SC01",
    },
  }];
}

export function limitFindings<T extends { family: string }>(findings: T[]): T[] {
  const families = new Set<string>();
  return findings.filter((finding) => {
    if (families.has(finding.family) || families.size >= 3) return false;
    families.add(finding.family);
    return true;
  });
}

export function focusOptionsFor(role: Role, mode: "demo" | "live", findings: RuleFinding[]): FocusOption[] {
  if (mode !== "demo") return [];
  const personalized = findings.flatMap((finding) => finding.focusOption ? [finding.focusOption] : []);
  const genericIds: StudyCardId[] = role === "jungle" ? ["SC03", "SC04", "SC06"] : role === "support" ? ["SC05", "SC04", "SC06"] : ["SC01", "SC04", "SC06"];
  const generic = genericIds.map((id) => {
    const card = cardData.find((candidate) => candidate.id === id)!;
    return {
      id: `generic:${id}`,
      title: card.title,
      generic: true,
      reason: "Bu genel bir çalışma seçeneğidir; maçlarından bir zayıflık çıkarılmadı.",
      metricId: id === "SC03" ? "M03.jungle-economy" : id === "SC05" ? "M06.vision" : id === "SC01" ? "M01.lane-farm" : id === "SC04" ? "M04.early-death" : "M05.death-events",
      contentId: id,
    };
  });
  const options = [...personalized, ...generic];
  const seen = new Set<string>();
  return options.filter((option) => {
    if (seen.has(option.contentId)) return false;
    seen.add(option.contentId);
    return true;
  }).slice(0, 3);
}

export function studyCard(registry: Registry, id: string): StudyCard | undefined {
  return registry.studyCards.find((card) => card.id === id);
}

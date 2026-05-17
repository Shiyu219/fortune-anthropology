const DEFAULT_BASE_URL = 'https://api.openai-next.com';
const MODEL = 'gpt-4o-mini';

type ChatStage =
  | 'scene-copy'
  | 'revelation'
  | 'wish-response'
  | 'follow-up'
  | 'share-card'
  | string;

interface SceneCopyResult {
  promptText: string;
  actionLabel: string;
  wishPlaceholder: string;
  successText: string;
}

interface FortuneResult {
  qianWen: string;
  caishenAdvice: string;
  actionAdvice: string;
}

interface OpenAIChatPayload {
  model: string;
  messages: Array<{ role: 'system' | 'user'; content: string }>;
  temperature: number;
}

class ApiError extends Error {
  status: number;
  detail?: unknown;

  constructor(message: string, status = 500, detail?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.detail = detail;
  }
}

function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}

function errorResponse(err: unknown): Response {
  if (err instanceof ApiError) {
    return jsonResponse(
      {
        error: err.message,
        detail: err.detail ?? err.message,
      },
      err.status,
    );
  }

  const message = err instanceof Error ? err.message : '服务器调用 AI API 时发生错误';
  return jsonResponse({ error: message, detail: message }, 500);
}

function clamp(text: string, maxLen: number): string {
  if (!text) return '';
  return text.length > maxLen ? text.slice(0, maxLen) : text;
}

function parseSceneCopyContent(content: string): SceneCopyResult {
  const trimmed = content.trim();
  const jsonMatch = trimmed.match(/\{[\s\S]*\}/);
  if (jsonMatch) {
    try {
      const parsed = JSON.parse(jsonMatch[0]) as Record<string, unknown>;
      return {
        promptText: clamp(String(parsed.promptText ?? '').trim(), 18),
        actionLabel: clamp(String(parsed.actionLabel ?? '').trim(), 10),
        wishPlaceholder: clamp(String(parsed.wishPlaceholder ?? '').trim(), 16),
        successText: clamp(String(parsed.successText ?? '').trim(), 22),
      };
    } catch {
      /* fall through */
    }
  }

  return {
    promptText: clamp(trimmed, 18),
    actionLabel: '点击互动',
    wishPlaceholder: '写下你的心愿',
    successText: '心愿已送出',
  };
}

function parseFortuneContent(content: string): FortuneResult {
  const trimmed = content.trim();
  const jsonMatch = trimmed.match(/\{[\s\S]*\}/);
  if (jsonMatch) {
    try {
      const parsed = JSON.parse(jsonMatch[0]) as Record<string, unknown>;
      return {
        qianWen:
          String(parsed.qianWen ?? '').trim() ||
          '云开见日，财源渐显；守正而行，自有回响。',
        caishenAdvice:
          String(parsed.caishenAdvice ?? '').trim() ||
          '财神笑言：心怀善意，脚踏实地，财气自会缓缓汇聚。',
        actionAdvice:
          String(parsed.actionAdvice ?? '').trim() ||
          '今日行动：为自己泡一杯茶，理清今日最想做的一件小事并完成它。',
      };
    } catch {
      /* fall through */
    }
  }

  return {
    qianWen: trimmed.slice(0, 120),
    caishenAdvice: trimmed,
    actionAdvice: '今日行动：把 AI 给出的建议记下一笔，选一件今天就能完成的小事去做。',
  };
}

async function callOpenAI(
  apiKey: string,
  baseUrl: string,
  payload: OpenAIChatPayload,
): Promise<string> {
  const apiUrl = `${baseUrl.replace(/\/$/, '')}/v1/chat/completions`;

  const aiResponse = await fetch(apiUrl, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  const responseText = await aiResponse.text();

  if (!aiResponse.ok) {
    throw new ApiError(
      `AI API 请求失败（HTTP ${aiResponse.status}）`,
      aiResponse.status,
      responseText,
    );
  }

  let data: { choices?: Array<{ message?: { content?: string } }> };
  try {
    data = JSON.parse(responseText) as typeof data;
  } catch {
    throw new ApiError('AI API 返回了无法解析的响应', 502, responseText);
  }

  const content = data?.choices?.[0]?.message?.content;
  if (!content || typeof content !== 'string') {
    throw new ApiError('AI API 响应中缺少有效文本内容', 502, data);
  }

  return content;
}

function buildSceneCopyPayload(body: Record<string, unknown>): OpenAIChatPayload {
  const sceneId = String(body.sceneId ?? '');
  const sceneTitle = String(body.sceneTitle ?? '');
  const sceneExplanation = String(body.sceneExplanation ?? '');
  const aiPromptSeed = String(body.aiPromptSeed ?? '');

  const userContent = [
    '请根据以下场景信息，生成互动页面的四句文案。',
    `场景 ID：${sceneId}`,
    `场景标题：${sceneTitle}`,
    `场景释义（供理解，不要照抄）：${sceneExplanation}`,
    `创作提示：${aiPromptSeed}`,
    '',
    '请严格只输出纯 JSON，不要 markdown 代码块，格式如下：',
    '{"promptText":"不超过18字","actionLabel":"不超过10字","wishPlaceholder":"不超过16字","successText":"不超过22字"}',
  ].join('\n');

  return {
    model: MODEL,
    messages: [
      {
        role: 'system',
        content:
          '你是一个招财祈福互动网页的文案生成器。请根据场景生成短小、有互动感、适合悬浮在图片上的中文文案。不要玄乎恐吓，不要承诺一定发财。严格遵守字数上限。只输出合法 JSON，不要其它文字。',
      },
      { role: 'user', content: userContent },
    ],
    temperature: 0.85,
  };
}

function buildRevelationPayload(body: Record<string, unknown>): OpenAIChatPayload {
  const wish = String(body.wish ?? '');
  const sceneTitle = String(body.sceneTitle ?? '');
  const guaName = String(body.guaName ?? '');
  const timestamp = String(body.timestamp ?? new Date().toISOString());

  const userContent = [
    '请根据以下信息生成财神签文（签文、财神建议、今日行动）。',
    `当前时间：${timestamp}`,
    sceneTitle ? `当前财气场景：${sceneTitle}` : '',
    guaName ? `六爻卦象：${guaName}` : '',
    wish.trim()
      ? `用户心愿：${wish.trim()}`
      : '用户未填写具体心愿，请给出温和通用的招财建议。',
    '',
    '请严格只输出 JSON，不要 markdown 代码块，格式如下：',
    '{"qianWen":"...","caishenAdvice":"财神笑言：...","actionAdvice":"今日行动：..."}',
  ]
    .filter(Boolean)
    .join('\n');

  return {
    model: MODEL,
    messages: [
      {
        role: 'system',
        content:
          '你是一个温和正向的财神签文生成器。语气亲切、积极，不涉及投资荐股。签文简短雅致；财神建议以「财神笑言：」开头；今日行动以「今日行动：」开头。只输出合法 JSON。',
      },
      { role: 'user', content: userContent },
    ],
    temperature: 0.8,
  };
}

async function handleSceneCopy(
  body: Record<string, unknown>,
  apiKey: string,
  baseUrl: string,
): Promise<Response> {
  const content = await callOpenAI(apiKey, baseUrl, buildSceneCopyPayload(body));
  return jsonResponse(parseSceneCopyContent(content));
}

async function handleRevelation(
  body: Record<string, unknown>,
  apiKey: string,
  baseUrl: string,
): Promise<Response> {
  const content = await callOpenAI(apiKey, baseUrl, buildRevelationPayload(body));
  return jsonResponse(parseFortuneContent(content));
}

export const onRequestPost: PagesFunction<Env> = async (context) => {
  try {
    const apiKey = context.env.OPENAI_API_KEY;
    if (!apiKey) {
      return jsonResponse(
        { error: '未配置 OPENAI_API_KEY', detail: '请在 Cloudflare Pages 环境变量中设置 OPENAI_API_KEY' },
        500,
      );
    }

    const baseUrl = context.env.OPENAI_BASE_URL || DEFAULT_BASE_URL;

    let body: Record<string, unknown>;
    try {
      body = (await context.request.json()) as Record<string, unknown>;
    } catch {
      return jsonResponse({ error: '请求体必须是 JSON', detail: 'Invalid JSON body' }, 400);
    }

    const stage = (body.stage as ChatStage | undefined) ?? 'revelation';

    if (stage === 'scene-copy') {
      return handleSceneCopy(body, apiKey, baseUrl);
    }

    if (
      stage === 'revelation' ||
      stage === 'wish-response' ||
      stage === 'follow-up' ||
      stage === 'share-card'
    ) {
      return handleRevelation(body, apiKey, baseUrl);
    }

    return handleRevelation(body, apiKey, baseUrl);
  } catch (err) {
    return errorResponse(err);
  }
};

export const onRequestOptions: PagesFunction = async () => {
  return new Response(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
};

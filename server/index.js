import express from 'express';
import cors from 'cors';
import { OPENAI_API_KEY, OPENAI_BASE_URL, PORT } from './config.js';

const app = express();
const baseUrl = OPENAI_BASE_URL.replace(/\/$/, '');

app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, port: PORT });
});

app.post('/api/chat', async (req, res) => {
  const stage = req.body?.stage ?? 'revelation';
  console.log('[server] POST /api/chat 收到请求', {
    stage,
    body: req.body,
    time: new Date().toISOString(),
  });

  if (stage === 'scene-copy') {
    return handleSceneCopy(req, res);
  }

  return handleRevelation(req, res);
});

async function handleSceneCopy(req, res) {
  console.log('[server] scene-copy request received', {
    sceneId: req.body?.sceneId,
    sceneTitle: req.body?.sceneTitle,
  });

  const {
    sceneId = '',
    sceneTitle = '',
    sceneExplanation = '',
    aiPromptSeed = '',
  } = req.body ?? {};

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

  const payload = {
    model: 'gpt-4o-mini',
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

  try {
    const content = await callOpenAI(payload);
    const copy = parseSceneCopyContent(content);
    console.log('[server] scene-copy 生成成功', { sceneId });
    return res.json(copy);
  } catch (err) {
    return sendError(res, err);
  }
}

async function handleRevelation(req, res) {
  const {
    wish = '',
    sceneTitle = '',
    guaName = '',
    timestamp = new Date().toISOString(),
  } = req.body ?? {};

  const userContent = [
    '请根据以下信息生成财神签文（签文、财神建议、今日行动）。',
    `当前时间：${timestamp}`,
    sceneTitle ? `当前财气场景：${sceneTitle}` : '',
    guaName ? `六爻卦象：${guaName}` : '',
    wish.trim() ? `用户心愿：${wish.trim()}` : '用户未填写具体心愿，请给出温和通用的招财建议。',
    '',
    '请严格只输出 JSON，不要 markdown 代码块，格式如下：',
    '{"qianWen":"...","caishenAdvice":"财神笑言：...","actionAdvice":"今日行动：..."}',
  ]
    .filter(Boolean)
    .join('\n');

  const payload = {
    model: 'gpt-4o-mini',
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

  try {
    const content = await callOpenAI(payload);
    const fortune = parseFortuneContent(content);
    console.log('[server] revelation 生成成功');
    return res.json(fortune);
  } catch (err) {
    return sendError(res, err);
  }
}

async function callOpenAI(payload) {
  const apiUrl = `${baseUrl}/v1/chat/completions`;
  console.log('[server] 正在请求 AI API', { url: apiUrl, model: payload.model });

  const aiResponse = await fetch(apiUrl, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${OPENAI_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  const responseText = await aiResponse.text();
  console.log('[server] AI API 响应', {
    status: aiResponse.status,
    ok: aiResponse.ok,
    bodyPreview: responseText.slice(0, 500),
  });

  if (!aiResponse.ok) {
    console.error('[server] AI API 请求失败', {
      status: aiResponse.status,
      body: responseText,
    });
    const err = new Error(`AI API 请求失败（HTTP ${aiResponse.status}）`);
    err.status = aiResponse.status;
    err.detail = responseText;
    throw err;
  }

  let data;
  try {
    data = JSON.parse(responseText);
  } catch {
    const err = new Error('AI API 返回了无法解析的响应');
    err.status = 502;
    err.detail = responseText;
    throw err;
  }

  const content = data?.choices?.[0]?.message?.content;
  if (!content || typeof content !== 'string') {
    const err = new Error('AI API 响应中缺少有效文本内容');
    err.status = 502;
    err.detail = data;
    throw err;
  }

  return content;
}

function sendError(res, err) {
  console.error('[server] 调用 AI API 时发生异常', err);
  const status = err.status ?? 500;
  return res.status(status).json({
    error: err.message ?? '服务器调用 AI API 时发生错误',
    detail: err.detail ?? (err instanceof Error ? err.message : String(err)),
  });
}

function parseSceneCopyContent(content) {
  const trimmed = content.trim();
  const jsonMatch = trimmed.match(/\{[\s\S]*\}/);
  if (jsonMatch) {
    try {
      const parsed = JSON.parse(jsonMatch[0]);
      return {
        promptText: clamp(String(parsed.promptText ?? '').trim(), 18),
        actionLabel: clamp(String(parsed.actionLabel ?? '').trim(), 10),
        wishPlaceholder: clamp(String(parsed.wishPlaceholder ?? '').trim(), 16),
        successText: clamp(String(parsed.successText ?? '').trim(), 22),
      };
    } catch (parseErr) {
      console.warn('[server] scene-copy JSON 解析失败', parseErr);
    }
  }

  return {
    promptText: clamp(trimmed, 18),
    actionLabel: '点击互动',
    wishPlaceholder: '写下你的心愿',
    successText: '心愿已送出',
  };
}

function parseFortuneContent(content) {
  const trimmed = content.trim();
  const jsonMatch = trimmed.match(/\{[\s\S]*\}/);
  if (jsonMatch) {
    try {
      const parsed = JSON.parse(jsonMatch[0]);
      return {
        qianWen: String(parsed.qianWen ?? '').trim() || '云开见日，财源渐显；守正而行，自有回响。',
        caishenAdvice:
          String(parsed.caishenAdvice ?? '').trim() ||
          '财神笑言：心怀善意，脚踏实地，财气自会缓缓汇聚。',
        actionAdvice:
          String(parsed.actionAdvice ?? '').trim() ||
          '今日行动：为自己泡一杯茶，理清今日最想做的一件小事并完成它。',
      };
    } catch (parseErr) {
      console.warn('[server] revelation JSON 解析失败', parseErr);
    }
  }

  return {
    qianWen: trimmed.slice(0, 120),
    caishenAdvice: trimmed,
    actionAdvice: '今日行动：把 AI 给出的建议记下一笔，选一件今天就能完成的小事去做。',
  };
}

function clamp(text, maxLen) {
  if (!text) return '';
  return text.length > maxLen ? `${text.slice(0, maxLen)}` : text;
}

app.listen(PORT, '127.0.0.1', () => {
  console.log(`[server] 代理服务已启动: http://127.0.0.1:${PORT}`);
  console.log(`[server] 健康检查: http://127.0.0.1:${PORT}/api/health`);
  console.log(`[server] OPENAI_BASE_URL=${baseUrl}`);
  console.log('[server] OPENAI_API_KEY=已写入 server/config.js');
});

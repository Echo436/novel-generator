import { useState, useRef, useEffect } from "react";
import ollama from "ollama";
import { marked } from "marked";
import {
  Layout,
  Input,
  Button,
  Typography,
  Spin,
  Space,
  Divider,
  Select,
} from "antd";
import {
  PlayCircleOutlined,
  RedoOutlined,
  PlusOutlined,
  DeleteOutlined,
} from "@ant-design/icons";
import "./App.css";

const { Sider, Content } = Layout;
const { TextArea } = Input;
const { Text, Title, Paragraph } = Typography;

function App() {
  const [topic, setTopic] = useState("");
  const [customPrompts, setCustomPrompts] = useState([]); // 自定义提示词列表
  const [plotDirection, setPlotDirection] = useState(""); // 后续情节发展（可选）
  const [novelContent, setNovelContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [streamingContent, setStreamingContent] = useState("");
  const [isGenerated, setIsGenerated] = useState(false);
  const [models, setModels] = useState([]); // 可用模型列表
  const [selectedModel, setSelectedModel] = useState(""); // 选中的模型
  const [loadingModels, setLoadingModels] = useState(false); // 加载模型列表状态
  const contentEndRef = useRef(null);
  const messagesRef = useRef([]); // 保存对话历史用于继续生成

  // 获取可用模型列表
  const fetchModels = async () => {
    setLoadingModels(true);
    try {
      const data = await ollama.list();
      const modelList = data.models || [];
      setModels(modelList);
      // 默认选中第一个模型
      if (modelList.length > 0 && !selectedModel) {
        setSelectedModel(modelList[0].name);
      }
    } catch (error) {
      console.error("获取模型列表失败:", error);
    } finally {
      setLoadingModels(false);
    }
  };

  // 组件加载时获取模型列表
  useEffect(() => {
    fetchModels();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 自动滚动到底部
  const scrollToBottom = () => {
    contentEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [novelContent, streamingContent]);

  // 生成小说
  const generateNovel = async () => {
    if (!topic.trim() || loading || !selectedModel) return;

    setLoading(true);
    setStreamingContent("");
    setNovelContent("");
    setIsGenerated(false);

    const systemMessage = {
      role: "system",
      content:
        "你是一个专业的小说作家。请根据用户提供的要求创作一篇引人入胜的小说。小说应该有生动的人物、精彩的情节和细腻的描写。每次生成一个主要段落，保持故事的连贯性。",
    };

    // 构建自定义提示词内容
    const customPromptsText = customPrompts
      .filter((p) => p.title.trim() && p.content.trim())
      .map((p) => `${p.title}：${p.content}`)
      .join("\n");

    const userMessage = {
      role: "user",
      content: customPromptsText
        ? `请根据以下主题创作一篇小说：${topic}\n\n${customPromptsText}`
        : `请根据以下主题创作一篇小说：${topic}`,
    };

    messagesRef.current = [systemMessage, userMessage];

    try {
      const stream = await ollama.chat({
        model: selectedModel,
        messages: messagesRef.current,
        think: false,
        stream: true,
      });

      let content = "";

      for await (const chunk of stream) {
        if (chunk.message.content) {
          content += chunk.message.content;
          setStreamingContent(content);
        }
      }

      // 流式输出完成后，保存完整内容
      setNovelContent(content);
      setStreamingContent("");
      setIsGenerated(true);

      // 将AI回复添加到对话历史
      messagesRef.current.push({
        role: "assistant",
        content: content,
      });
    } catch (error) {
      console.error("Error:", error);
      setNovelContent("抱歉，生成小说时发生了错误：" + error.message);
      setStreamingContent("");
    } finally {
      setLoading(false);
    }
  };

  // 继续生成
  const continueNovel = async () => {
    if (loading) return;

    setLoading(true);
    setStreamingContent("");

    const continueMessage = {
      role: "user",
      content: plotDirection.trim()
        ? `继续创作，后续情节发展方向：${plotDirection}\n\n保持情节的连贯性和吸引力。`
        : "继续创作，保持情节的连贯性和吸引力。",
    };

    messagesRef.current.push(continueMessage);
    setPlotDirection(""); // 清空情节发展输入框

    try {
      const stream = await ollama.chat({
        model: selectedModel,
        messages: messagesRef.current,
        think: false,
        stream: true,
      });

      let content = "";

      for await (const chunk of stream) {
        if (chunk.message.content) {
          content += chunk.message.content;
          setStreamingContent(content);
        }
      }

      // 流式输出完成后，追加到现有内容
      const newContent = novelContent + "\n\n" + content;
      setNovelContent(newContent);
      setStreamingContent("");

      // 将AI回复添加到对话历史
      messagesRef.current.push({
        role: "assistant",
        content: content,
      });
    } catch (error) {
      console.error("Error:", error);
      setStreamingContent("");
    } finally {
      setLoading(false);
    }
  };

  // 添加自定义提示词
  const addCustomPrompt = () => {
    setCustomPrompts([
      ...customPrompts,
      { id: Date.now(), title: "", content: "" },
    ]);
  };

  // 更新自定义提示词
  const updateCustomPrompt = (id, field, value) => {
    setCustomPrompts(
      customPrompts.map((p) => (p.id === id ? { ...p, [field]: value } : p))
    );
  };

  // 删除自定义提示词
  const removeCustomPrompt = (id) => {
    setCustomPrompts(customPrompts.filter((p) => p.id !== id));
  };

  // 重新开始
  const resetNovel = () => {
    setTopic("");
    setCustomPrompts([]);
    setPlotDirection("");
    setNovelContent("");
    setStreamingContent("");
    setIsGenerated(false);
    messagesRef.current = [];
  };

  return (
    <Layout className="app-layout">
      {/* 左侧可折叠侧边栏 */}
      <Sider
        collapsible
        width={300}
        collapsedWidth={0}
        className="app-sider"
        theme="light"
      >
        <div className="sider-content">
          <div className="sider-header">
            <Title level={4} style={{ margin: 0 }}>
              小说生成器
            </Title>
          </div>

          <Divider style={{ margin: "16px 0" }} />

          <div className="sider-form">
            {/* 模型选择 */}
            <Text strong style={{ marginBottom: 4, display: "block" }}>
              选择模型 <Text type="danger">*</Text>
            </Text>
            <Select
              value={selectedModel}
              onChange={setSelectedModel}
              style={{ width: "100%", marginBottom: 16 }}
              loading={loadingModels}
              disabled={isGenerated || loading}
              placeholder="选择一个模型"
              options={models.map((m) => ({
                value: m.name,
                label: (
                  <div>
                    <span>{m.name}</span>
                    <span
                      style={{ color: "#999", fontSize: 12, marginLeft: 8 }}
                    >
                      {m.details?.parameter_size || ""}
                    </span>
                  </div>
                ),
              }))}
            />

            <Text strong style={{ marginBottom: 4, display: "block" }}>
              小说主题 <Text type="danger">*</Text>
            </Text>
            <TextArea
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="输入你想要的小说主题，例如：一个关于时间旅行的爱情故事..."
              autoSize={{ minRows: 3, maxRows: 6 }}
              style={{ marginBottom: 16 }}
              disabled={isGenerated || loading}
            />

            {/* 自定义提示词列表 - 仅在未生成时显示 */}
            {!isGenerated && (
              <>
                {customPrompts.map((prompt) => (
                  <div key={prompt.id} className="custom-prompt-item">
                    <div className="custom-prompt-header">
                      <Input
                        value={prompt.title}
                        onChange={(e) =>
                          updateCustomPrompt(prompt.id, "title", e.target.value)
                        }
                        placeholder="提示词标题，如：主要人物"
                        size="small"
                        style={{ flex: 1 }}
                        disabled={loading}
                      />
                      <Button
                        type="text"
                        danger
                        icon={<DeleteOutlined />}
                        onClick={() => removeCustomPrompt(prompt.id)}
                        size="small"
                        disabled={loading}
                      />
                    </div>
                    <TextArea
                      value={prompt.content}
                      onChange={(e) =>
                        updateCustomPrompt(prompt.id, "content", e.target.value)
                      }
                      placeholder="提示词内容..."
                      autoSize={{ minRows: 2, maxRows: 4 }}
                      disabled={loading}
                    />
                  </div>
                ))}
                <Button
                  type="dashed"
                  icon={<PlusOutlined />}
                  onClick={addCustomPrompt}
                  block
                  style={{ marginBottom: 16 }}
                  disabled={loading}
                >
                  添加提示词
                </Button>
              </>
            )}

            {/* 情节发展输入框 - 仅在已生成后显示 */}
            {isGenerated && (
              <>
                <Text strong style={{ marginBottom: 8, display: "block" }}>
                  后续情节发展 <Text type="secondary">（可选）</Text>
                </Text>
                <TextArea
                  value={plotDirection}
                  onChange={(e) => setPlotDirection(e.target.value)}
                  placeholder="输入你希望的情节发展方向，例如：主角遇到了意想不到的敌人..."
                  autoSize={{ minRows: 3, maxRows: 6 }}
                  style={{ marginBottom: 16 }}
                  disabled={loading}
                />
              </>
            )}
          </div>

          {/* 底部按钮区域 */}
          <div className="sider-footer">
            <Space orientation="vertical" style={{ width: "100%" }} size="middle">
              {!isGenerated && (
                <Button
                  type="primary"
                  icon={<PlayCircleOutlined />}
                  onClick={generateNovel}
                  disabled={!topic.trim() || loading || !selectedModel}
                  size="large"
                  block
                >
                  开始创作
                </Button>
              )}

              {isGenerated && (
                <Button
                  type="primary"
                  icon={<PlayCircleOutlined />}
                  onClick={continueNovel}
                  disabled={loading}
                  size="large"
                  block
                >
                  继续创作
                </Button>
              )}

              <Button
                icon={<RedoOutlined />}
                onClick={resetNovel}
                disabled={loading}
                size="large"
                block
              >
                重新开始
              </Button>
            </Space>
          </div>
        </div>
      </Sider>

      {/* 主内容区域 */}
      <Layout>
        <Content className="app-content">
          {/* 空状态提示 */}
          {!novelContent && !streamingContent && !loading && (
            <div className="empty-state">
              <Title type="secondary" level={3}>
                在左侧输入小说主题，开始你的创作之旅
              </Title>
            </div>
          )}

          {/* 小说内容展示 */}
          {(novelContent || streamingContent || loading) && (
            <div className="novel-content-wrapper">
              {/* 小说正文 */}
              <div className="novel-text">
                {novelContent && (
                  <div
                    className="novel-paragraph markdown-content"
                    dangerouslySetInnerHTML={{ __html: marked(novelContent) }}
                  />
                )}
                {streamingContent && (
                  <div className="novel-paragraph streaming">
                    <div
                      className="markdown-content"
                      dangerouslySetInnerHTML={{
                        __html: marked(streamingContent),
                      }}
                    />
                  </div>
                )}
                {loading && !streamingContent && (
                  <div className="loading-container">
                    <Space>
                      <Spin size="small" />
                      <Text type="secondary">正在创作中...</Text>
                    </Space>
                  </div>
                )}
                <div ref={contentEndRef} />
              </div>
            </div>
          )}
        </Content>
      </Layout>
    </Layout>
  );
}

export default App;

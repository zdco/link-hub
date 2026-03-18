import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const devTools = await prisma.category.create({
    data: {
      name: "开发工具",
      icon: "🛠️",
      sortOrder: 0,
      links: {
        create: [
          { name: "GitLab", url: "https://gitlab.example.com", description: "代码仓库", sortOrder: 0 },
          { name: "Jenkins", url: "https://jenkins.example.com", description: "CI/CD 平台", sortOrder: 1 },
          { name: "SonarQube", url: "https://sonar.example.com", description: "代码质量检测", sortOrder: 2 },
        ],
      },
    },
  });

  const monitor = await prisma.category.create({
    data: {
      name: "监控运维",
      icon: "📊",
      sortOrder: 1,
      links: {
        create: [
          { name: "Grafana", url: "https://grafana.example.com", description: "监控面板", sortOrder: 0 },
          { name: "Kibana", url: "https://kibana.example.com", description: "日志查询", sortOrder: 1 },
        ],
      },
    },
  });

  const docs = await prisma.category.create({
    data: {
      name: "文档知识库",
      icon: "📚",
      sortOrder: 2,
      links: {
        create: [
          { name: "Confluence", url: "https://wiki.example.com", description: "团队 Wiki", sortOrder: 0 },
          { name: "API 文档", url: "https://api-docs.example.com", description: "接口文档中心", sortOrder: 1 },
        ],
      },
    },
  });

  console.log("Seed data created:", { devTools, monitor, docs });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

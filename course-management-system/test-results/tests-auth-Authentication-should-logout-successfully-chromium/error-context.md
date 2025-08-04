# Page snapshot

```yaml
- main:
  - img "book"
  - heading "科研实验班课程管理系统" [level=1]
  - paragraph: 华中科技大学机械科学与工程学院
  - heading "用户登录" [level=2]
  - tablist:
    - tab "账号密码登录" [selected]
    - tab "手机号登录" [disabled]
  - tabpanel "账号密码登录":
    - img "user"
    - textbox "用户名"
    - img "lock"
    - textbox "密码"
    - img "eye-invisible"
    - checkbox "记住我"
    - text: 记住我
    - link "忘记密码？":
      - /url: "#forgot"
    - button "登 录"
  - paragraph: 快速体验（演示账号）
  - button "教授登录"
  - button "学生登录"
  - button "秘书登录"
  - button "领导登录"
  - paragraph: © 2025 华中科技大学机械科学与工程学院
```
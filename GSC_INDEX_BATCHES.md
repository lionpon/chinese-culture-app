# GSC 手动申请索引批次台账

> 背景：2026-11-30 Coverage 导出 622 未索引（404×465 / 重复×109 / 已抓取未索引×23 / 已发现未索引×9 / 其他×16）。
> 手动申请名额 ~10/天。记录每批申请清单，防丢失。

## 第 1 批（~11/30-12/1，清单未落盘，失传）

## 第 2 批（2026-12-06 修正版，经 URL Inspection API 逐条核验为真实未索引/需重抓页）
> ⚠️ 早前版本 A 组 6 个 grand-opening/housewarming URL 为**臆造 slug 的错误清单**（EVENTS 无此二事件，页面 404），已作废。教训：候选 URL 必须逐条 curl 验证 200 再交给用户。

**A 组：已抓取/已发现未索引（直接申请）**
1. https://www.culture-of-china.com/guide/dream-meaning
2. https://www.culture-of-china.com/world-cup
3. https://www.culture-of-china.com/insights/dragon-2027-fortune
4. https://www.culture-of-china.com/insights/pig-2027-fortune
5. https://www.culture-of-china.com/ru/insights/dragon-2027-fortune
6. https://www.culture-of-china.com/ru/insights/pig-2027-fortune

**B 组：重复页无规范（canonical 12/1 已部署，申请索引 = 触发重抓认领新 canonical）**
7. https://www.culture-of-china.com/ru/guide/dream-meaning
8. https://www.culture-of-china.com/guide/wedding-dates-2026
9. https://www.culture-of-china.com/guide/iching
10. https://www.culture-of-china.com/ru/guide/wedding-dates-2026

## 检查工具
- URL Inspection API（服务账号 + 本地代理 7890）；交付用户前必须 curl 逐条验证 200

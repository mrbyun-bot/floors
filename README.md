# 몇 층짜리 산

AI가 권한 산을 오르면 아파트 몇 층을 걸어 오르는 셈인지 보여 주고, 우리 집 계단으로 먼저 올라 보게 하는 사이트입니다.

https://mrbyun-bot.github.io/floors/

## 왜 만들었나

GenRank.com에서 "초보자에게 가장 좋은 등산 코스는?"에 대한 AI 답변 6개를 읽었습니다(2026-12-20 측정). 6개 모두 "완만하다"는 말을 썼지만, 얼마나 올라가는지 숫자로 알려 준 답은 없었습니다. 6개가 모두 꼽은 아차산은 역에서 약 255m, 아파트로 약 91층입니다.

## 하는 일

- 산 33곳의 오르는 높이를 아파트 층수로 보여 주고, 길을 손으로 밀며 어디서 가팔라지는지 봅니다.
- 우리 집 층수를 넣으면 계단을 몇 번 오르면 되는지 알려 줍니다.
- 계단을 한 번 올라 시간을 재면, 그 빠르기로 산을 오르는 데 걸리는 시간을 어림합니다.
- 다녀온 산을 표시하면 누적 층수가 쌓이고, 조금 더 높은 다음 산을 알려 줍니다(기기에만 저장).
- 가장 가파른 구간의 기울기를 휴대폰을 기울여 느껴 봅니다.

## GenRank API를 쓰는 곳

`scripts/collect.mjs`가 `GET /api/v2/questions/{slug}/results?language=ko`를 질문 5개에 대해 부릅니다(일주일에 5건).

| 응답 필드 | 쓰는 곳 |
|---|---|
| `responses[].response_text` | "완만"이라고 했는지, 해발 높이와 오르는 높이를 숫자로 말했는지 셉니다. 전문은 저장하지 않습니다 |
| `responses[].entities[].name` | 어느 AI가 어느 산을 꼽았는지. 둘레길만 권한 답은 뺍니다 |
| `responses[].model_id`, `week_start` | AI 이름과 측정 주 표시 |

질문: `mountain-trails-beginners-ko`, `mountains-hiking-ko`, `travel-mountains-best-general`, `travel-mountains-best-general-2`, `hiking-destinations-breathtaking-ko`

API 키는 [ask-again](https://github.com/mrbyun-bot/ask-again) 저장소 한 곳에만 두었습니다. 그곳의 `mountain` 작업이 같은 코드로 매주 월요일 자료를 받고, 이 저장소는 `npm run pull`로 결과를 가져와 다시 배포합니다.

층수는 `tools/`가 미리 계산합니다. OpenStreetMap 길에서 출발점과 정상을 잇는 짧은 길을 찾고, Terrain Tiles 고도로 오르막을 더해 한 층 2.8m로 나눕니다.

## 어림값의 한계

- 오르내림은 8m가 넘는 것만 셉니다. 고도 자료의 칸이 커서 짧은 계단과 바위는 담지 못합니다.
- 지도의 짧은 길이라 공식 탐방로와 다를 수 있습니다. 통제 구간과 날씨는 다루지 않습니다.
- AI가 둘레길이나 자락길을 권한 답은 정상을 권한 것으로 세지 않습니다.

## 직접 돌려 보기

```
npm test
npm run dev    # http://localhost:4174/floors/ (키 없이 됩니다)
GENRANK_API_KEY=내_키 npm run collect    # 답변을 직접 새로 받을 때
```

## 출처

AI 답변 GenRank.com, 길 © OpenStreetMap 기여자(ODbL), 고도 [Terrain Tiles](https://github.com/tilezen/joerd/blob/master/docs/attribution.md). `data/mountains.json`은 OpenStreetMap에서 나온 자료라 ODbL을 따릅니다.

기획과 코드에 Claude를 썼습니다.

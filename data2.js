// Nội dung Đợt 2: đảo Ngữ pháp HSK 3–4, đảo Ôn lại Hán ngữ 1–4, bài nghe hiểu cho 4 đảo cũ.
// Mọi câu ví dụ là câu tự soạn cho bối cảnh nhà hàng – khách sạn.

/* ---------- Đảo Ngữ pháp HSK 3–4 ----------
   Mỗi mẫu câu: vi = giải thích, f = công thức, err = lỗi hay mắc, ex = [chữ Hán, pinyin, dịch],
   order = câu để xếp lại (t = các mảnh, alt = cách xếp khác cũng đúng),
   tf = [câu, đúng/sai, giải thích], fill = điền vào chỗ trống (a = đáp án, o = lựa chọn). */
window.GRAMMAR = {
  id: "gp", name: "Ngữ pháp HSK 3–4", zh: "语法闯关", color: "#ffd56b",
  points: [
  { id: "ba", name: "Câu chữ 把", pat: "把",
    vi: "Nhấn mạnh việc xử lý một đối tượng đã xác định (cả hai bên đều biết là cái nào) và kết quả của việc đó. Rất hay dùng khi nhờ khách hoặc báo cho khách biết mình làm gì với đồ của họ.",
    f: "Chủ ngữ + 把 + tân ngữ (đã xác định) + động từ + thành phần khác (了 / 好 / 在… / 给… / 到…)",
    err: [
      "Để động từ đứng một mình ở cuối: ✗ 我把房卡忘。→ ✓ 我把房卡忘在房间里了。",
      "Tân ngữ chưa xác định: ✗ 我把一个房间打扫了。→ ✓ 我把这个房间打扫干净了。",
      "Đặt 不/没 sau 把: ✗ 我把行李没放好。→ ✓ 我没把行李放好。"
    ],
    ex: [
      ["请把护照给我看一下。", "Qǐng bǎ hùzhào gěi wǒ kàn yíxià.", "Xin cho tôi xem hộ chiếu một chút."],
      ["我马上把您的行李送到房间。", "Wǒ mǎshàng bǎ nín de xíngli sòngdào fángjiān.", "Tôi sẽ mang hành lý của anh/chị lên phòng ngay."],
      ["服务员已经把桌子擦干净了。", "Fúwùyuán yǐjīng bǎ zhuōzi cā gānjìng le.", "Nhân viên đã lau sạch bàn rồi."]
    ],
    order: [
      { t: ["请", "把", "护照", "给", "我"], hz: "请把护照给我。", py: "Qǐng bǎ hùzhào gěi wǒ.", vi: "Xin đưa hộ chiếu cho tôi." },
      { t: ["我", "已经", "把", "房间", "打扫", "好", "了"], hz: "我已经把房间打扫好了。", py: "Wǒ yǐjīng bǎ fángjiān dǎsǎo hǎo le.", vi: "Tôi đã dọn xong phòng rồi." }
    ],
    tf: [
      ["我把房卡忘在房间里了。", true, "Đúng: sau 忘 có 在房间里 nói rõ kết quả (quên ở đâu)."],
      ["我把那本书看。", false, "Sai: sau động từ cần thành phần khác, ví dụ 我把那本书看完了。"]
    ],
    fill: [
      { s: "请＿＿行李放在这儿。", a: "把", o: ["把", "被", "比", "给"], py: "Qǐng bǎ xíngli fàng zài zhèr.", vi: "Xin để hành lý ở đây." },
      { s: "您可以＿＿垃圾放在门口，我们会来收。", a: "把", o: ["把", "被", "比", "对"], py: "Nín kěyǐ bǎ lājī fàng zài ménkǒu, wǒmen huì lái shōu.", vi: "Anh/chị có thể để rác ở cửa, chúng tôi sẽ đến thu." }
    ] },

  { id: "bei", name: "Câu bị động 被", pat: "被",
    vi: "Chủ ngữ là người/vật chịu tác động. Thường dùng cho chuyện không như ý (bị mất, bị hỏng, bị làm bẩn), nhưng tiếng Trung hiện đại cũng dùng cho chuyện bình thường.",
    f: "Đối tượng + 被 (+ người làm) + động từ + thành phần khác (了 / kết quả)",
    err: [
      "Thiếu kết quả sau động từ: ✗ 这个房间被打扫。→ ✓ 这个房间已经被打扫干净了。",
      "Dịch máy móc chữ “được” bằng 被: “Món này được nhiều người thích” → ✓ 这道菜很受欢迎 (nói 被很多人喜欢 nghe gượng).",
      "Đặt 没 sau 被: ✗ 我的钱包被没偷。→ ✓ 我的钱包没被偷。"
    ],
    ex: [
      ["我的手机被人偷了。", "Wǒ de shǒujī bèi rén tōu le.", "Điện thoại của tôi bị người ta lấy trộm rồi."],
      ["客人的衣服被咖啡弄脏了。", "Kèrén de yīfu bèi kāfēi nòngzāng le.", "Quần áo của khách bị cà phê làm bẩn rồi."],
      ["最后一个大床房已经被订走了。", "Zuìhòu yí ge dàchuángfáng yǐjīng bèi dìngzǒu le.", "Phòng giường lớn cuối cùng đã bị đặt mất rồi."]
    ],
    order: [
      { t: ["我的", "钱包", "被", "小偷", "偷", "走", "了"], hz: "我的钱包被小偷偷走了。", py: "Wǒ de qiánbāo bèi xiǎotōu tōuzǒu le.", vi: "Ví của tôi bị kẻ trộm lấy mất rồi." },
      { t: ["蛋糕", "被", "孩子们", "吃", "完", "了"], hz: "蛋糕被孩子们吃完了。", py: "Dàngāo bèi háizimen chīwán le.", vi: "Bánh kem bị bọn trẻ ăn hết rồi." }
    ],
    tf: [
      ["杯子被服务员打破了。", true, "Đúng: đối tượng 杯子 + 被 + người làm 服务员 + động từ 打 + kết quả 破."],
      ["我的护照被丢了。", false, "Sai: tự mình đánh mất thì không dùng 被. Nói 我的护照丢了 hoặc 我把护照丢了。"]
    ],
    fill: [
      { s: "我的雨伞＿＿别人拿走了。", a: "被", o: ["被", "把", "比", "对"], py: "Wǒ de yǔsǎn bèi biérén názǒu le.", vi: "Ô của tôi bị người khác cầm mất rồi." },
      { s: "客人的衣服＿＿咖啡弄脏了。", a: "被", o: ["被", "把", "跟", "比"], py: "Kèrén de yīfu bèi kāfēi nòngzāng le.", vi: "Quần áo của khách bị cà phê làm bẩn." }
    ] },

  { id: "shide", name: "Cấu trúc 是…的", pat: "是…的",
    vi: "Nhấn mạnh thời gian, nơi chốn, cách thức hoặc người làm của một việc ĐÃ xảy ra. Người nghe đã biết việc đó xảy ra rồi, chỉ hỏi hoặc nói rõ chi tiết.",
    f: "Chủ ngữ + 是 + (thời gian / nơi chốn / cách thức) + động từ + 的",
    err: [
      "Quên 的 ở cuối câu: ✗ 我是昨天来。→ ✓ 我是昨天来的。",
      "Dùng cho việc chưa xảy ra: ✗ 我们是明天走的。→ ✓ 我们明天走。"
    ],
    ex: [
      ["您是什么时候到的？", "Nín shì shénme shíhou dào de?", "Anh/chị đến lúc nào ạ?"],
      ["我们是坐飞机来的。", "Wǒmen shì zuò fēijī lái de.", "Chúng tôi đến bằng máy bay."],
      ["这个房间是在网上订的。", "Zhège fángjiān shì zài wǎngshang dìng de.", "Phòng này là đặt trên mạng."]
    ],
    order: [
      { t: ["你们", "是", "从", "哪儿", "来", "的"], hz: "你们是从哪儿来的？", py: "Nǐmen shì cóng nǎr lái de?", vi: "Các bạn từ đâu đến?" },
      { t: ["我", "是", "坐", "出租车", "来", "的"], hz: "我是坐出租车来的。", py: "Wǒ shì zuò chūzūchē lái de.", vi: "Tôi đến bằng taxi." }
    ],
    tf: [
      ["我是去年开始学汉语的。", true, "Đúng: nhấn mạnh thời gian (去年) của việc đã xảy ra."],
      ["我们是下个月去北京的。", false, "Sai: 是…的 chỉ dùng cho việc đã xảy ra. Nói 我们下个月去北京。"]
    ],
    fill: [
      { s: "您是怎么来酒店＿＿？", a: "的", o: ["的", "了", "过", "着"], py: "Nín shì zěnme lái jiǔdiàn de?", vi: "Anh/chị đến khách sạn bằng cách nào?" },
      { s: "这道菜＿＿我们厨师自己想出来的。", a: "是", o: ["是", "把", "被", "在"], py: "Zhè dào cài shì wǒmen chúshī zìjǐ xiǎng chūlai de.", vi: "Món này là do đầu bếp chúng tôi tự nghĩ ra." }
    ] },

  { id: "yijiu", name: "Cấu trúc 一…就…", pat: "一…就…",
    vi: "Hai việc nối nhau ngay lập tức: vừa A là B. Cũng dùng cho thói quen, điều kiện: hễ A là B.",
    f: "Chủ ngữ + 一 + động từ 1，(chủ ngữ 2) + 就 + động từ 2",
    err: [
      "Quên 就: ✗ 我一下班，去吃饭。→ ✓ 我一下班就去吃饭。",
      "Đặt 一 trước chủ ngữ khi hai vế cùng chủ ngữ: ✗ 一我回家就睡觉。→ ✓ 我一回家就睡觉。",
      "Đọc sai 一: trước thanh 4 đọc yí (一到 yí dào), trước thanh 1, 2, 3 đọc yì (一吃 yì chī)."
    ],
    ex: [
      ["客人一到，我们就给他办入住。", "Kèrén yí dào, wǒmen jiù gěi tā bàn rùzhù.", "Khách vừa đến là chúng tôi làm thủ tục nhận phòng ngay."],
      ["我一吃辣的就肚子疼。", "Wǒ yì chī là de jiù dùzi téng.", "Tôi cứ ăn cay là đau bụng."],
      ["房间一打扫好，我就通知您。", "Fángjiān yì dǎsǎo hǎo, wǒ jiù tōngzhī nín.", "Phòng vừa dọn xong là tôi báo anh/chị ngay."]
    ],
    order: [
      { t: ["我", "一", "下班", "就", "去", "接", "你"], hz: "我一下班就去接你。", py: "Wǒ yí xiàbān jiù qù jiē nǐ.", vi: "Tan ca là mình đi đón bạn ngay." },
      { t: ["他", "一", "喝", "酒", "就", "脸红"], hz: "他一喝酒就脸红。", py: "Tā yì hē jiǔ jiù liǎn hóng.", vi: "Anh ấy cứ uống rượu là đỏ mặt." }
    ],
    tf: [
      ["我一到机场就给你打电话。", true, "Đúng: chủ ngữ 我 + 一 + 到机场 + 就 + 打电话."],
      ["一我看到菜单，就想点牛肉粉。", false, "Sai: 一 đứng sau chủ ngữ: 我一看到菜单，就想点牛肉粉。"]
    ],
    fill: [
      { s: "客人一进门，服务员＿＿说“欢迎光临”。", a: "就", o: ["就", "才", "都", "再"], py: "Kèrén yí jìn mén, fúwùyuán jiù shuō “huānyíng guānglín”.", vi: "Khách vừa vào cửa, nhân viên liền nói “Chào mừng quý khách”." },
      { s: "我＿＿听到电话响就去接。", a: "一", o: ["一", "先", "才", "都"], py: "Wǒ yì tīngdào diànhuà xiǎng jiù qù jiē.", vi: "Tôi vừa nghe điện thoại reo là đi nghe máy ngay." }
    ] },

  { id: "suiran", name: "Cấu trúc 虽然…但是…", pat: "虽然…但是…",
    vi: "Nhượng bộ: tuy A nhưng B. Hai vế trái chiều nhau. 但是 có thể thay bằng 可是; vế sau hay có 还是 / 也.",
    f: "(Chủ ngữ) + 虽然 + A，但是 / 可是 + B",
    err: [
      "Dùng nhầm 所以: ✗ 虽然下雨，所以我们没出去。→ ✓ 因为下雨，所以我们没出去。(hoặc 虽然下雨，但是我们还是出去了。)",
      "Đặt 但是 sau chủ ngữ của vế sau: ✗ 虽然很累，我但是很开心。→ ✓ 虽然很累，但是我很开心。"
    ],
    ex: [
      ["虽然房间不大，但是很干净。", "Suīrán fángjiān bú dà, dànshì hěn gānjìng.", "Tuy phòng không lớn nhưng rất sạch."],
      ["虽然今天客人很多，但是大家都很有耐心。", "Suīrán jīntiān kèrén hěn duō, dànshì dàjiā dōu hěn yǒu nàixīn.", "Tuy hôm nay đông khách nhưng mọi người đều rất kiên nhẫn."],
      ["这家店虽然有点儿贵，但是菜很好吃。", "Zhè jiā diàn suīrán yǒudiǎnr guì, dànshì cài hěn hǎochī.", "Quán này tuy hơi đắt nhưng món rất ngon."]
    ],
    order: [
      { t: ["虽然", "下雨", "了", "但是", "客人", "还是", "来", "了"], hz: "虽然下雨了，但是客人还是来了。", py: "Suīrán xià yǔ le, dànshì kèrén háishi lái le.", vi: "Tuy trời mưa nhưng khách vẫn đến." },
      { t: ["这个", "房间", "虽然", "小", "但是", "很", "安静"], hz: "这个房间虽然小，但是很安静。", py: "Zhège fángjiān suīrán xiǎo, dànshì hěn ānjìng.", vi: "Phòng này tuy nhỏ nhưng rất yên tĩnh.", alt: ["虽然这个房间小但是很安静"] }
    ],
    tf: [
      ["虽然菜有点儿辣，但是很好吃。", true, "Đúng: hai vế trái chiều (cay ↔ ngon), nối bằng 虽然…但是…"],
      ["虽然他很忙，所以没来。", false, "Sai: 虽然 đi với 但是/可是. Muốn nói nguyên nhân thì dùng 因为他很忙，所以没来。"]
    ],
    fill: [
      { s: "虽然价格有点儿高，＿＿服务非常好。", a: "但是", o: ["但是", "所以", "因为", "而且"], py: "Suīrán jiàgé yǒudiǎnr gāo, dànshì fúwù fēicháng hǎo.", vi: "Tuy giá hơi cao nhưng dịch vụ rất tốt." },
      { s: "＿＿我学了四年汉语，但是听力还不太好。", a: "虽然", o: ["虽然", "因为", "如果", "除了"], py: "Suīrán wǒ xuéle sì nián Hànyǔ, dànshì tīnglì hái bú tài hǎo.", vi: "Tuy đã học tiếng Trung bốn năm nhưng khả năng nghe của mình vẫn chưa tốt lắm." }
    ] },

  { id: "ruguo", name: "Cấu trúc 如果…就…", pat: "如果…就…",
    vi: "Giả định: nếu A thì B. Văn nói hay bỏ 如果 hoặc bỏ 就, nhưng khi nói với khách nên nói đủ cho rõ ràng, lịch sự.",
    f: "如果 + điều kiện，(chủ ngữ) + 就 + kết quả",
    err: [
      "Đặt 就 trước chủ ngữ: ✗ 如果下雨，就我们不去了。→ ✓ 如果下雨，我们就不去了。",
      "Dịch “thì” thành 那么 ở mọi câu: trong văn nói chỉ cần 就 là tự nhiên."
    ],
    ex: [
      ["如果您需要什么，就给前台打电话。", "Rúguǒ nín xūyào shénme, jiù gěi qiántái dǎ diànhuà.", "Nếu anh/chị cần gì thì gọi cho lễ tân."],
      ["如果您对菜不满意，我们马上给您换。", "Rúguǒ nín duì cài bù mǎnyì, wǒmen mǎshàng gěi nín huàn.", "Nếu anh/chị không hài lòng với món ăn, chúng tôi sẽ đổi ngay."],
      ["如果明天不下雨，我们就去海边。", "Rúguǒ míngtiān bú xià yǔ, wǒmen jiù qù hǎibiān.", "Nếu mai không mưa thì chúng mình ra biển."]
    ],
    order: [
      { t: ["如果", "您", "累", "了", "就", "先", "休息", "吧"], hz: "如果您累了，就先休息吧。", py: "Rúguǒ nín lèi le, jiù xiān xiūxi ba.", vi: "Nếu anh/chị mệt thì nghỉ ngơi trước đi ạ.", alt: ["您如果累了就先休息吧"] },
      { t: ["如果", "明天", "下雨", "我们", "就", "不", "去", "了"], hz: "如果明天下雨，我们就不去了。", py: "Rúguǒ míngtiān xià yǔ, wǒmen jiù bú qù le.", vi: "Nếu mai mưa thì chúng ta không đi nữa.", alt: ["明天如果下雨我们就不去了"] }
    ],
    tf: [
      ["如果你有时间，就来我家吃饭吧。", true, "Đúng: 如果 + điều kiện, 就 + đề nghị."],
      ["如果下雨，就我们在酒店吃饭。", false, "Sai: 就 đứng sau chủ ngữ, trước động từ: 如果下雨，我们就在酒店吃饭。"]
    ],
    fill: [
      { s: "＿＿您不吃辣，我们可以做不辣的。", a: "如果", o: ["如果", "虽然", "一", "除了"], py: "Rúguǒ nín bù chī là, wǒmen kěyǐ zuò bú là de.", vi: "Nếu anh/chị không ăn cay, chúng tôi có thể làm món không cay." },
      { s: "如果房间太吵，我们＿＿给您换一间。", a: "就", o: ["就", "才", "把", "被"], py: "Rúguǒ fángjiān tài chǎo, wǒmen jiù gěi nín huàn yì jiān.", vi: "Nếu phòng ồn quá, chúng tôi sẽ đổi cho anh/chị phòng khác." }
    ] },

  { id: "chule", name: "Cấu trúc 除了…以外", pat: "除了…以外",
    vi: "Hai nghĩa ngược nhau, phân biệt bằng phó từ ở vế sau: đi với 还 / 也 = ngoài A ra còn… (tính cả A); đi với 都 = trừ A ra thì đều… (loại A ra). 以外 có thể lược bỏ.",
    f: "除了 + A + (以外)，chủ ngữ + 还 / 也 + … (cộng thêm)  |  除了 + A + (以外)，… + 都 + … (loại trừ)",
    err: [
      "Nhầm hai nghĩa: muốn nói “Tiểu Vương không đi, còn lại đều đi” → ✓ 除了小王以外，我们都去了。(không dùng 还).",
      "Đặt 还 trước chủ ngữ: ✗ 除了牛肉粉，还我想吃春卷。→ ✓ 除了牛肉粉，我还想吃春卷。"
    ],
    ex: [
      ["除了越南菜以外，我们还有中国菜。", "Chúle Yuènán cài yǐwài, wǒmen hái yǒu Zhōngguó cài.", "Ngoài món Việt, chúng tôi còn có món Trung."],
      ["除了星期一以外，餐厅每天都营业。", "Chúle xīngqīyī yǐwài, cāntīng měi tiān dōu yíngyè.", "Trừ thứ Hai, nhà hàng mở cửa tất cả các ngày."],
      ["除了刷卡，您也可以用手机支付。", "Chúle shuākǎ, nín yě kěyǐ yòng shǒujī zhīfù.", "Ngoài quẹt thẻ, anh/chị cũng có thể thanh toán bằng điện thoại."]
    ],
    order: [
      { t: ["除了", "早餐", "以外", "我们", "还", "提供", "晚餐"], hz: "除了早餐以外，我们还提供晚餐。", py: "Chúle zǎocān yǐwài, wǒmen hái tígōng wǎncān.", vi: "Ngoài bữa sáng, chúng tôi còn phục vụ bữa tối.", alt: ["我们除了早餐以外还提供晚餐"] },
      { t: ["除了", "他", "以外", "大家", "都", "来", "了"], hz: "除了他以外，大家都来了。", py: "Chúle tā yǐwài, dàjiā dōu lái le.", vi: "Trừ anh ấy ra, mọi người đều đến rồi." }
    ],
    tf: [
      ["除了牛肉粉以外，我还想吃春卷。", true, "Đúng: 还 = cộng thêm (muốn ăn cả phở bò và nem)."],
      ["除了咖啡以外，我都喜欢喝茶。", false, "Sai: “ngoài cà phê, tôi còn thích uống trà” phải dùng 还: 除了咖啡以外，我还喜欢喝茶。"]
    ],
    fill: [
      { s: "除了房费以外，＿＿要交押金。", a: "还", o: ["还", "都", "就", "才"], py: "Chúle fángfèi yǐwài, hái yào jiāo yājīn.", vi: "Ngoài tiền phòng ra còn phải đóng tiền cọc." },
      { s: "除了星期一以外，我们每天＿＿营业。", a: "都", o: ["都", "还", "就", "再"], py: "Chúle xīngqīyī yǐwài, wǒmen měi tiān dōu yíngyè.", vi: "Trừ thứ Hai, ngày nào chúng tôi cũng mở cửa." }
    ] },

  { id: "jieguo", name: "Bổ ngữ kết quả 好 / 完 / 到", pat: "V + 好/完/到",
    vi: "Đứng ngay sau động từ để nói kết quả: 完 = làm xong, hết; 好 = xong và ổn thỏa, sẵn sàng; 到 = đạt được mục đích (tìm thấy, mua được, nhìn thấy, đến nơi).",
    f: "Động từ + 好 / 完 / 到 (+ 了)  |  Phủ định: 没 + động từ + 好 / 完 / 到",
    err: [
      "Phủ định bằng 不: ✗ 我不做完作业。→ ✓ 我还没做完作业。",
      "Tiếng Việt “tìm rồi” chưa chắc là “tìm thấy”: 我找了 (đã tìm) khác 我找到了 (đã tìm thấy)."
    ],
    ex: [
      ["您的房间已经准备好了。", "Nín de fángjiān yǐjīng zhǔnbèi hǎo le.", "Phòng của anh/chị đã chuẩn bị xong rồi."],
      ["客人吃完饭以后想打包。", "Kèrén chīwán fàn yǐhòu xiǎng dǎbāo.", "Khách ăn xong muốn gói mang về."],
      ["我找到您的护照了，在前台。", "Wǒ zhǎodào nín de hùzhào le, zài qiántái.", "Tôi tìm thấy hộ chiếu của anh/chị rồi, ở quầy lễ tân."]
    ],
    order: [
      { t: ["我", "还", "没", "做", "完", "作业"], hz: "我还没做完作业。", py: "Wǒ hái méi zuòwán zuòyè.", vi: "Mình vẫn chưa làm xong bài tập.", alt: ["我作业还没做完"] },
      { t: ["我", "终于", "买", "到", "火车票", "了"], hz: "我终于买到火车票了。", py: "Wǒ zhōngyú mǎidào huǒchēpiào le.", vi: "Cuối cùng mình cũng mua được vé tàu.", alt: ["我终于买到了火车票"] }
    ],
    tf: [
      ["我找了你的钥匙，可是没找到。", true, "Đúng: 找了 = đã tìm; 没找到 = không tìm thấy."],
      ["我不吃完饭。", false, "Sai: phủ định kết quả dùng 没: 我还没吃完饭。"]
    ],
    fill: [
      { s: "我找了半天，终于找＿＿房卡了。", a: "到", o: ["到", "完", "好", "懂"], py: "Wǒ zhǎole bàntiān, zhōngyú zhǎodào fángkǎ le.", vi: "Tìm mãi, cuối cùng mình cũng thấy thẻ phòng." },
      { s: "这本书我已经看＿＿了，还给你。", a: "完", o: ["完", "到", "见", "住"], py: "Zhè běn shū wǒ yǐjīng kànwán le, huán gěi nǐ.", vi: "Cuốn sách này mình đọc xong rồi, trả bạn nè." }
    ] },

  { id: "quxiang", name: "Bổ ngữ xu hướng", pat: "V + 来/去",
    vi: "Đứng sau động từ để chỉ hướng di chuyển. 来 = về phía người nói, 去 = rời xa người nói. Bổ ngữ kép: 上来, 下去, 进来, 出去, 回来, 过去, 起来…",
    f: "Động từ + 来 / 去  |  Động từ + 上 / 下 / 进 / 出 / 回 / 过 / 起 + 来 / 去  |  Tân ngữ nơi chốn đứng trước 来/去: 回家来, 走进房间去",
    err: [
      "Đặt tân ngữ nơi chốn sau 来/去: ✗ 他回来家了。→ ✓ 他回家来了 / 他回到家了。",
      "Nhầm hướng: lễ tân ở sảnh gọi điện lên phòng mời khách xuống thì nói 请您下来一下 (xuống chỗ tôi), không nói 下去."
    ],
    ex: [
      ["请进来，请坐。", "Qǐng jìnlai, qǐng zuò.", "Mời vào, mời ngồi."],
      ["服务员把菜端上来了。", "Fúwùyuán bǎ cài duān shànglai le.", "Nhân viên đã bưng món lên."],
      ["行李我们会帮您送上去。", "Xíngli wǒmen huì bāng nín sòng shàngqu.", "Hành lý chúng tôi sẽ giúp anh/chị mang lên."]
    ],
    order: [
      { t: ["请", "您", "把", "护照", "拿", "出来"], hz: "请您把护照拿出来。", py: "Qǐng nín bǎ hùzhào ná chūlai.", vi: "Mời anh/chị lấy hộ chiếu ra." },
      { t: ["他", "从", "楼上", "跑", "下来", "了"], hz: "他从楼上跑下来了。", py: "Tā cóng lóushàng pǎo xiàlai le.", vi: "Anh ấy từ trên lầu chạy xuống." }
    ],
    tf: [
      ["他回来家了。", false, "Sai: tân ngữ nơi chốn đặt giữa: 他回家来了 hoặc 他回到家了。"],
      ["请把行李拿进来。", true, "Đúng: 拿 + 进来 (mang vào phía người nói)."]
    ],
    fill: [
      { s: "（Lễ tân gọi lên phòng）我们在大堂等您，请您＿＿一下。", a: "下来", o: ["下来", "下去", "上来", "出去"], py: "Wǒmen zài dàtáng děng nín, qǐng nín xiàlai yíxià.", vi: "Chúng tôi đang đợi ở sảnh, mời anh/chị xuống một chút." },
      { s: "外面下雨了，快把衣服收＿＿吧！", a: "进来", o: ["进来", "出去", "上去", "过去"], py: "Wàimiàn xià yǔ le, kuài bǎ yīfu shōu jìnlai ba!", vi: "Ngoài trời mưa rồi, mau mang quần áo vào đi!" }
    ] },

  { id: "yuelai", name: "Cấu trúc 越来越", pat: "越来越",
    vi: "Càng ngày càng: mức độ tăng dần theo thời gian. Sau 越来越 là tính từ hoặc động từ chỉ tâm lý (喜欢, 想, 习惯…), cuối câu hay có 了.",
    f: "Chủ ngữ + 越来越 + tính từ / động từ tâm lý (+ 了)",
    err: [
      "Thêm 很/非常 sau 越来越: ✗ 客人越来越很多。→ ✓ 客人越来越多。",
      "Nhầm với 越 A 越 B (càng A càng B): 越来越 chỉ theo thời gian; 越吃越喜欢 là càng ăn càng thích."
    ],
    ex: [
      ["来越南旅游的中国客人越来越多。", "Lái Yuènán lǚyóu de Zhōngguó kèrén yuè lái yuè duō.", "Khách Trung Quốc đến Việt Nam du lịch ngày càng nhiều."],
      ["天气越来越热了。", "Tiānqì yuè lái yuè rè le.", "Trời ngày càng nóng."],
      ["你的汉语说得越来越好了！", "Nǐ de Hànyǔ shuō de yuè lái yuè hǎo le!", "Bạn nói tiếng Trung ngày càng giỏi!"]
    ],
    order: [
      { t: ["我们", "酒店", "的", "客人", "越来越", "多", "了"], hz: "我们酒店的客人越来越多了。", py: "Wǒmen jiǔdiàn de kèrén yuè lái yuè duō le.", vi: "Khách của khách sạn chúng tôi ngày càng đông." },
      { t: ["他", "越来越", "喜欢", "越南菜", "了"], hz: "他越来越喜欢越南菜了。", py: "Tā yuè lái yuè xǐhuan Yuènán cài le.", vi: "Anh ấy ngày càng thích món Việt." }
    ],
    tf: [
      ["房价越来越很贵了。", false, "Sai: bỏ 很: 房价越来越贵了。"],
      ["我越来越喜欢这份工作了。", true, "Đúng: 越来越 + động từ tâm lý 喜欢."]
    ],
    fill: [
      { s: "这家餐厅的客人＿＿多了。", a: "越来越", o: ["越来越", "最", "非常", "比"], py: "Zhè jiā cāntīng de kèrén yuè lái yuè duō le.", vi: "Khách của nhà hàng này ngày càng đông." },
      { s: "来岘港旅游的人越来＿＿多。", a: "越", o: ["越", "很", "更", "都"], py: "Lái Xiàngǎng lǚyóu de rén yuè lái yuè duō.", vi: "Người đến Đà Nẵng du lịch ngày càng nhiều." }
    ] },

  { id: "bi", name: "So sánh với 比", pat: "A 比 B…",
    vi: "So sánh hơn: A 比 B + tính từ (+ mức chênh lệch). Không dùng 很/非常 trước tính từ. Hơn nhiều: 得多 / 多了; hơn một chút: 一点儿; phủ định: A 没有 B (那么) + tính từ.",
    f: "A + 比 + B + tính từ (+ 一点儿 / 得多 / số lượng)  |  A + 没有 + B + (那么) + tính từ",
    err: [
      "Thêm 很 trong câu 比: ✗ 这个房间比那个房间很大。→ ✓ 这个房间比那个房间大得多。",
      "Phủ định bằng 不比: 不比 thường mang ý phản bác (“chẳng hơn gì”). Muốn nói “không bằng” thì dùng 没有: ✓ 这个房间没有那个大。"
    ],
    ex: [
      ["大床房比双床房贵十万越南盾。", "Dàchuángfáng bǐ shuāngchuángfáng guì shí wàn Yuènándùn.", "Phòng giường lớn đắt hơn phòng hai giường 100.000 đồng."],
      ["今天的客人比昨天多得多。", "Jīntiān de kèrén bǐ zuótiān duō de duō.", "Khách hôm nay đông hơn hôm qua nhiều."],
      ["这个房间没有那个房间安静。", "Zhège fángjiān méiyǒu nàge fángjiān ānjìng.", "Phòng này không yên tĩnh bằng phòng kia."]
    ],
    order: [
      { t: ["这家", "饭店", "比", "那家", "便宜", "一点儿"], hz: "这家饭店比那家便宜一点儿。", py: "Zhè jiā fàndiàn bǐ nà jiā piányi yìdiǎnr.", vi: "Khách sạn này rẻ hơn khách sạn kia một chút." },
      { t: ["今天", "比", "昨天", "热", "得", "多"], hz: "今天比昨天热得多。", py: "Jīntiān bǐ zuótiān rè de duō.", vi: "Hôm nay nóng hơn hôm qua nhiều." }
    ],
    tf: [
      ["我比我哥哥很高。", false, "Sai: không dùng 很 trong câu 比: 我比我哥哥高一点儿 / 高得多。"],
      ["这个菜没有那个菜辣。", true, "Đúng: A 没有 B + tính từ = A không … bằng B."]
    ],
    fill: [
      { s: "海边的房间＿＿城里的房间贵。", a: "比", o: ["比", "跟", "把", "被"], py: "Hǎibiān de fángjiān bǐ chéng lǐ de fángjiān guì.", vi: "Phòng ở biển đắt hơn phòng trong thành phố." },
      { s: "我的汉语没有她＿＿好。", a: "那么", o: ["那么", "比", "很", "更"], py: "Wǒ de Hànyǔ méiyǒu tā nàme hǎo.", vi: "Tiếng Trung của mình không giỏi bằng bạn ấy." }
    ] }
  ],
  // Từ khóa của đảo ngữ pháp, dùng cho hai mini-game.
  keys: [
    { hz: "把", py: "bǎ", vi: "giới từ 把 (đem, lấy)" }, { hz: "被", py: "bèi", vi: "bị, được (bị động)" },
    { hz: "虽然", py: "suīrán", vi: "tuy, mặc dù" }, { hz: "但是", py: "dànshì", vi: "nhưng" },
    { hz: "如果", py: "rúguǒ", vi: "nếu" }, { hz: "除了", py: "chúle", vi: "ngoài… ra, trừ" },
    { hz: "以外", py: "yǐwài", vi: "ngoài ra" }, { hz: "已经", py: "yǐjīng", vi: "đã" },
    { hz: "终于", py: "zhōngyú", vi: "cuối cùng thì" }, { hz: "打扫", py: "dǎsǎo", vi: "quét dọn" },
    { hz: "准备", py: "zhǔnbèi", vi: "chuẩn bị" }, { hz: "便宜", py: "piányi", vi: "rẻ" },
    { hz: "行李", py: "xíngli", vi: "hành lý" }, { hz: "钱包", py: "qiánbāo", vi: "ví tiền" },
    { hz: "小偷", py: "xiǎotōu", vi: "kẻ trộm" }, { hz: "出租车", py: "chūzūchē", vi: "taxi" },
    { hz: "火车票", py: "huǒchēpiào", vi: "vé tàu hỏa" }, { hz: "提供", py: "tígōng", vi: "cung cấp" },
    { hz: "营业", py: "yíngyè", vi: "kinh doanh, mở cửa" }, { hz: "通知", py: "tōngzhī", vi: "thông báo" }
  ]
};

/* ---------- Đảo Ôn lại Hán ngữ 1–4: 60 từ thông dụng (danh sách tự soạn) ---------- */
window.HN_REVIEW = {
  id: "hn", name: "Ôn lại Hán ngữ 1–4", zh: "温故知新", color: "#9fd0ff",
  words: [
    { id:"hn_renshi", hz:"认识", py:"rènshi", hv:"nhận thức", pos:"động từ", vi:"quen biết; nhận ra",
      d:["认识你很高兴。","Rènshi nǐ hěn gāoxìng.","Rất vui được quen bạn."],
      cf:[["知道","zhīdao","biết","认识 là quen người, biết mặt chữ; 知道 là biết một thông tin."]] },
    { id:"hn_yijing", hz:"已经", py:"yǐjīng", hv:"dĩ kinh", pos:"phó từ", vi:"đã",
      d:["客人已经到了。","Kèrén yǐjīng dào le.","Khách đã đến rồi."],
      cf:[["自己","zìjǐ","bản thân","己 (jǐ) nét cuối không nhô lên; 已 (yǐ) nét dọc nhô lên một nửa."]] },
    { id:"hn_zhunbei", hz:"准备", py:"zhǔnbèi", hv:"chuẩn bị", pos:"động từ", vi:"chuẩn bị",
      d:["我在准备明天的考试。","Wǒ zài zhǔnbèi míngtiān de kǎoshì.","Mình đang chuẩn bị cho bài thi ngày mai."] },
    { id:"hn_juede", hz:"觉得", py:"juéde", hv:"giác đắc", pos:"động từ", vi:"cảm thấy, thấy rằng",
      d:["我觉得这家的菜很好吃。","Wǒ juéde zhè jiā de cài hěn hǎochī.","Mình thấy món ăn quán này rất ngon."],
      cf:[["感觉","gǎnjué","cảm giác","感觉 làm được danh từ (我的感觉); 觉得 chỉ là động từ."]] },
    { id:"hn_bangzhu", hz:"帮助", py:"bāngzhù", hv:"bang trợ", pos:"động từ / danh từ", vi:"giúp đỡ; sự giúp đỡ",
      d:["谢谢你的帮助！","Xièxie nǐ de bāngzhù!","Cảm ơn sự giúp đỡ của bạn!"],
      cf:[["帮忙","bāngmáng","giúp (động từ li hợp)","Không nói 帮忙我; nói 帮我一个忙 hoặc 帮我."]] },
    { id:"hn_gaosu", hz:"告诉", py:"gàosu", hv:"cáo tố", pos:"động từ", vi:"nói cho biết, báo cho",
      d:["请告诉我您的房间号。","Qǐng gàosu wǒ nín de fángjiān hào.","Xin cho tôi biết số phòng của anh/chị."],
      cf:[["说","shuō","nói","告诉 + người + việc; 说 không đi thẳng với người: 跟他说."]] },
    { id:"hn_xiwang", hz:"希望", py:"xīwàng", hv:"hi vọng", pos:"động từ / danh từ", vi:"hy vọng, mong",
      d:["希望您住得愉快。","Xīwàng nín zhù de yúkuài.","Mong anh/chị có kỳ lưu trú vui vẻ."] },
    { id:"hn_jieshao", hz:"介绍", py:"jièshào", hv:"giới thiệu", pos:"động từ", vi:"giới thiệu",
      d:["我来介绍一下，这是我们经理。","Wǒ lái jièshào yíxià, zhè shì wǒmen jīnglǐ.","Để tôi giới thiệu, đây là quản lý của chúng tôi."] },
    { id:"hn_lvyou", hz:"旅游", py:"lǚyóu", hv:"lữ du", pos:"động từ", vi:"du lịch",
      d:["我想去中国旅游。","Wǒ xiǎng qù Zhōngguó lǚyóu.","Mình muốn đi du lịch Trung Quốc."] },
    { id:"hn_jichang", hz:"机场", py:"jīchǎng", hv:"cơ trường", pos:"danh từ", vi:"sân bay",
      d:["从酒店到机场要半个小时。","Cóng jiǔdiàn dào jīchǎng yào bàn ge xiǎoshí.","Từ khách sạn ra sân bay mất nửa tiếng."] },
    { id:"hn_fangbian", hz:"方便", py:"fāngbiàn", hv:"phương tiện", pos:"tính từ", vi:"tiện lợi, thuận tiện",
      d:["住在这儿很方便，附近有超市。","Zhù zài zhèr hěn fāngbiàn, fùjìn yǒu chāoshì.","Ở đây rất tiện, gần đó có siêu thị."] },
    { id:"hn_fujin", hz:"附近", py:"fùjìn", hv:"phụ cận", pos:"danh từ", vi:"gần đây, xung quanh",
      d:["附近有银行吗？","Fùjìn yǒu yínháng ma?","Gần đây có ngân hàng không?"] },
    { id:"hn_dasuan", hz:"打算", py:"dǎsuan", hv:"đả toán", pos:"động từ / danh từ", vi:"dự định",
      d:["毕业以后你打算做什么？","Bìyè yǐhòu nǐ dǎsuan zuò shénme?","Tốt nghiệp xong bạn định làm gì?"] },
    { id:"hn_jingchang", hz:"经常", py:"jīngcháng", hv:"kinh thường", pos:"phó từ", vi:"thường xuyên",
      d:["他经常来我们餐厅吃饭。","Tā jīngcháng lái wǒmen cāntīng chī fàn.","Anh ấy thường đến nhà hàng chúng tôi ăn."] },
    { id:"hn_yiban", hz:"一般", py:"yìbān", hv:"nhất ban", pos:"tính từ", vi:"thông thường; bình thường (không xuất sắc)",
      d:["我一般七点起床。","Wǒ yìbān qī diǎn qǐchuáng.","Mình thường dậy lúc 7 giờ."],
      cf:[["一样","yíyàng","giống nhau","Cùng chữ 一 nhưng nghĩa khác hẳn."]] },
    { id:"hn_guanxi", hz:"关系", py:"guānxi", hv:"quan hệ", pos:"danh từ", vi:"quan hệ; liên quan",
      d:["没关系，我们再找一下。","Méi guānxi, wǒmen zài zhǎo yíxià.","Không sao, chúng ta tìm lại xem."] },
    { id:"hn_jiancha", hz:"检查", py:"jiǎnchá", hv:"kiểm tra", pos:"động từ", vi:"kiểm tra",
      d:["退房前我们要检查一下房间。","Tuìfáng qián wǒmen yào jiǎnchá yíxià fángjiān.","Trước khi trả phòng chúng tôi cần kiểm tra phòng một chút."] },
    { id:"hn_zhuyi", hz:"注意", py:"zhùyì", hv:"chú ý", pos:"động từ", vi:"chú ý",
      d:["地很滑，请注意安全。","Dì hěn huá, qǐng zhùyì ānquán.","Sàn trơn, xin chú ý an toàn."] },
    { id:"hn_xiguan", hz:"习惯", py:"xíguàn", hv:"tập quán", pos:"danh từ / động từ", vi:"thói quen; quen với",
      d:["我还不习惯这里的天气。","Wǒ hái bù xíguàn zhèlǐ de tiānqì.","Mình vẫn chưa quen thời tiết ở đây."] },
    { id:"hn_huanjing", hz:"环境", py:"huánjìng", hv:"hoàn cảnh", pos:"danh từ", vi:"môi trường, không gian",
      d:["这家餐厅环境很好。","Zhè jiā cāntīng huánjìng hěn hǎo.","Không gian nhà hàng này rất đẹp."] },
    { id:"hn_zhiliang", hz:"质量", py:"zhìliàng", hv:"chất lượng", pos:"danh từ", vi:"chất lượng",
      d:["这里的服务质量很高。","Zhèlǐ de fúwù zhìliàng hěn gāo.","Chất lượng dịch vụ ở đây rất cao."] },
    { id:"hn_jiage", hz:"价格", py:"jiàgé", hv:"giá cách", pos:"danh từ", vi:"giá cả",
      d:["房间的价格包括早餐。","Fángjiān de jiàgé bāokuò zǎocān.","Giá phòng đã bao gồm bữa sáng."] },
    { id:"hn_dazhe", hz:"打折", py:"dǎzhé", hv:"đả chiết", pos:"động từ", vi:"giảm giá",
      d:["周末住房打八折。","Zhōumò zhùfáng dǎ bā zhé.","Cuối tuần giá phòng giảm 20% (chỉ trả 80%)."] },
    { id:"hn_xinxian", hz:"新鲜", py:"xīnxiān", hv:"tân tiên", pos:"tính từ", vi:"tươi",
      d:["这些海鲜都是今天早上买的，很新鲜。","Zhèxiē hǎixiān dōu shì jīntiān zǎoshang mǎi de, hěn xīnxiān.","Hải sản này đều mua sáng nay, rất tươi."] },
    { id:"hn_weidao", hz:"味道", py:"wèidào", hv:"vị đạo", pos:"danh từ", vi:"mùi vị",
      d:["这个汤的味道怎么样？","Zhège tāng de wèidào zěnmeyàng?","Vị món canh này thế nào?"] },
    { id:"hn_yinliao", hz:"饮料", py:"yǐnliào", hv:"ẩm liệu", pos:"danh từ", vi:"đồ uống",
      d:["请问您要喝什么饮料？","Qǐngwèn nín yào hē shénme yǐnliào?","Xin hỏi anh/chị muốn uống gì?"] },
    { id:"hn_pijiu", hz:"啤酒", py:"píjiǔ", hv:"bi tửu", pos:"danh từ", vi:"bia",
      d:["来两瓶冰啤酒。","Lái liǎng píng bīng píjiǔ.","Cho hai chai bia lạnh."] },
    { id:"hn_shuiguo", hz:"水果", py:"shuǐguǒ", hv:"thủy quả", pos:"danh từ", vi:"trái cây",
      d:["越南的水果又便宜又好吃。","Yuènán de shuǐguǒ yòu piányi yòu hǎochī.","Trái cây Việt Nam vừa rẻ vừa ngon."] },
    { id:"hn_kuaizi", hz:"筷子", py:"kuàizi", hv:"khoái tử", pos:"danh từ", vi:"đũa",
      d:["服务员，请再给我一双筷子。","Fúwùyuán, qǐng zài gěi wǒ yì shuāng kuàizi.","Em ơi, cho tôi thêm một đôi đũa."] },
    { id:"hn_panzi", hz:"盘子", py:"pánzi", hv:"bàn tử", pos:"danh từ", vi:"đĩa",
      d:["请把空盘子拿走。","Qǐng bǎ kōng pánzi názǒu.","Làm ơn dọn đĩa trống đi."] },
    { id:"hn_dianti", hz:"电梯", py:"diàntī", hv:"điện thê", pos:"danh từ", vi:"thang máy",
      d:["电梯在您的右边。","Diàntī zài nín de yòubian.","Thang máy ở bên phải anh/chị."] },
    { id:"hn_kongtiao", hz:"空调", py:"kōngtiáo", hv:"không điều", pos:"danh từ", vi:"điều hòa",
      d:["房间的空调有点儿吵。","Fángjiān de kōngtiáo yǒudiǎnr chǎo.","Điều hòa trong phòng hơi ồn."],
      cf:[["空房","kòngfáng","phòng trống","Ở 空调 đọc kōng (thanh 1); ở 空房 đọc kòng (thanh 4)."]] },
    { id:"hn_xishoujian", hz:"洗手间", py:"xǐshǒujiān", hv:"tẩy thủ gian", pos:"danh từ", vi:"nhà vệ sinh",
      d:["请问洗手间在哪儿？","Qǐngwèn xǐshǒujiān zài nǎr?","Xin hỏi nhà vệ sinh ở đâu?"] },
    { id:"hn_xinglixiang", hz:"行李箱", py:"xínglixiāng", hv:"hành lý tương", pos:"danh từ", vi:"vali",
      d:["我的行李箱太重了。","Wǒ de xínglixiāng tài zhòng le.","Vali của mình nặng quá."] },
    { id:"hn_dizhi", hz:"地址", py:"dìzhǐ", hv:"địa chỉ", pos:"danh từ", vi:"địa chỉ",
      d:["请把酒店的地址发给我。","Qǐng bǎ jiǔdiàn de dìzhǐ fā gěi wǒ.","Làm ơn gửi cho tôi địa chỉ khách sạn."] },
    { id:"hn_haoma", hz:"号码", py:"hàomǎ", hv:"hiệu mã", pos:"danh từ", vi:"số (điện thoại, phòng…)",
      d:["您的手机号码是多少？","Nín de shǒujī hàomǎ shì duōshao?","Số điện thoại của anh/chị là bao nhiêu?"] },
    { id:"hn_lianxi", hz:"联系", py:"liánxì", hv:"liên hệ", pos:"động từ", vi:"liên hệ, liên lạc",
      d:["有问题可以随时联系我们。","Yǒu wèntí kěyǐ suíshí liánxì wǒmen.","Có vấn đề gì có thể liên hệ chúng tôi bất cứ lúc nào."],
      cf:[["练习","liànxí","luyện tập","Gần âm: liánxì (thanh 2–4) và liànxí (thanh 4–2)."]] },
    { id:"hn_wenti", hz:"问题", py:"wèntí", hv:"vấn đề", pos:"danh từ", vi:"câu hỏi; vấn đề",
      d:["这个问题我来解决。","Zhège wèntí wǒ lái jiějué.","Vấn đề này để tôi giải quyết."] },
    { id:"hn_huida", hz:"回答", py:"huídá", hv:"hồi đáp", pos:"động từ", vi:"trả lời",
      d:["请回答我的问题。","Qǐng huídá wǒ de wèntí.","Làm ơn trả lời câu hỏi của tôi."] },
    { id:"hn_jieshi", hz:"解释", py:"jiěshì", hv:"giải thích", pos:"động từ", vi:"giải thích",
      d:["我来给您解释一下这张账单。","Wǒ lái gěi nín jiěshì yíxià zhè zhāng zhàngdān.","Để tôi giải thích hóa đơn này cho anh/chị."] },
    { id:"hn_tongyi", hz:"同意", py:"tóngyì", hv:"đồng ý", pos:"động từ", vi:"đồng ý",
      d:["经理同意给您换房间。","Jīnglǐ tóngyì gěi nín huàn fángjiān.","Quản lý đồng ý đổi phòng cho anh/chị."] },
    { id:"hn_danxin", hz:"担心", py:"dānxīn", hv:"đảm tâm", pos:"động từ", vi:"lo lắng",
      d:["别担心，我们马上帮您找。","Bié dānxīn, wǒmen mǎshàng bāng nín zhǎo.","Đừng lo, chúng tôi tìm giúp anh/chị ngay."] },
    { id:"hn_zhaoji", hz:"着急", py:"zháojí", hv:"trước cấp", pos:"tính từ", vi:"sốt ruột, cuống",
      d:["您别着急，飞机还有两个小时才起飞。","Nín bié zháojí, fēijī hái yǒu liǎng ge xiǎoshí cái qǐfēi.","Anh/chị đừng vội, còn hai tiếng nữa máy bay mới cất cánh."],
      cf:[["等着","děngzhe","đang đợi","着 còn đọc zhe (trợ từ chỉ trạng thái), khác zháo trong 着急."]] },
    { id:"hn_haipa", hz:"害怕", py:"hàipà", hv:"hại phạ", pos:"động từ", vi:"sợ",
      d:["我害怕坐飞机。","Wǒ hàipà zuò fēijī.","Mình sợ đi máy bay."] },
    { id:"hn_gaoxing", hz:"高兴", py:"gāoxìng", hv:"cao hứng", pos:"tính từ", vi:"vui, vui mừng",
      d:["很高兴为您服务。","Hěn gāoxìng wèi nín fúwù.","Rất vui được phục vụ anh/chị."] },
    { id:"hn_shengqi", hz:"生气", py:"shēngqì", hv:"sinh khí", pos:"động từ / tính từ", vi:"tức giận",
      d:["客人等了很久，有点儿生气。","Kèrén děngle hěn jiǔ, yǒudiǎnr shēngqì.","Khách đợi lâu quá nên hơi bực."] },
    { id:"hn_shufu", hz:"舒服", py:"shūfu", hv:"thư phục", pos:"tính từ", vi:"dễ chịu, thoải mái",
      d:["这张床很舒服。","Zhè zhāng chuáng hěn shūfu.","Chiếc giường này rất êm."] },
    { id:"hn_ganjing", hz:"干净", py:"gānjìng", hv:"can tịnh", pos:"tính từ", vi:"sạch sẽ",
      d:["房间打扫得很干净。","Fángjiān dǎsǎo de hěn gānjìng.","Phòng được dọn rất sạch."] },
    { id:"hn_reqing", hz:"热情", py:"rèqíng", hv:"nhiệt tình", pos:"tính từ", vi:"nhiệt tình",
      d:["这里的服务员都很热情。","Zhèlǐ de fúwùyuán dōu hěn rèqíng.","Nhân viên ở đây ai cũng nhiệt tình."] },
    { id:"hn_renzhen", hz:"认真", py:"rènzhēn", hv:"nhận chân", pos:"tính từ", vi:"nghiêm túc, chăm chỉ, cẩn thận",
      d:["她工作很认真。","Tā gōngzuò hěn rènzhēn.","Cô ấy làm việc rất chăm chỉ, cẩn thận."] },
    { id:"hn_limao", hz:"礼貌", py:"lǐmào", hv:"lễ mạo", pos:"danh từ / tính từ", vi:"lễ phép, lịch sự",
      d:["对客人说话要有礼貌。","Duì kèrén shuōhuà yào yǒu lǐmào.","Nói chuyện với khách phải lịch sự."] },
    { id:"hn_anpai", hz:"安排", py:"ānpái", hv:"an bài", pos:"động từ", vi:"sắp xếp",
      d:["我们会安排车去机场接您。","Wǒmen huì ānpái chē qù jīchǎng jiē nín.","Chúng tôi sẽ sắp xếp xe ra sân bay đón anh/chị."] },
    { id:"hn_canguan", hz:"参观", py:"cānguān", hv:"tham quan", pos:"động từ", vi:"tham quan",
      d:["欢迎来我们酒店参观。","Huānyíng lái wǒmen jiǔdiàn cānguān.","Chào mừng đến tham quan khách sạn chúng tôi."] },
    { id:"hn_chidao", hz:"迟到", py:"chídào", hv:"trì đáo", pos:"động từ", vi:"đến muộn",
      d:["对不起，我迟到了。","Duìbuqǐ, wǒ chídào le.","Xin lỗi, mình đến muộn."] },
    { id:"hn_tiqian", hz:"提前", py:"tíqián", hv:"đề tiền", pos:"động từ", vi:"làm trước, sớm hơn dự định",
      d:["请提前一天预订。","Qǐng tíqián yì tiān yùdìng.","Vui lòng đặt trước một ngày."] },
    { id:"hn_jishi", hz:"及时", py:"jíshí", hv:"cập thời", pos:"tính từ", vi:"kịp thời",
      d:["有问题请及时告诉我们。","Yǒu wèntí qǐng jíshí gàosu wǒmen.","Có vấn đề gì xin báo ngay cho chúng tôi."] },
    { id:"hn_turan", hz:"突然", py:"tūrán", hv:"đột nhiên", pos:"tính từ / phó từ", vi:"đột nhiên, bất ngờ",
      d:["突然下起大雨来了。","Tūrán xià qǐ dà yǔ lái le.","Trời đột nhiên đổ mưa to."] },
    { id:"hn_zuihou", hz:"最后", py:"zuìhòu", hv:"tối hậu", pos:"danh từ", vi:"cuối cùng",
      d:["这是最后一个空房了。","Zhè shì zuìhòu yí ge kòngfáng le.","Đây là phòng trống cuối cùng rồi."] },
    { id:"hn_bijiao", hz:"比较", py:"bǐjiào", hv:"tỉ giảo", pos:"phó từ / động từ", vi:"khá, tương đối; so sánh",
      d:["这个房间比较安静。","Zhège fángjiān bǐjiào ānjìng.","Phòng này khá yên tĩnh."],
      cf:[["比","bǐ","so với","Câu so sánh dùng 比: 我比他高. Không nói ✗ 我比较他高."]] },
    { id:"hn_erqie", hz:"而且", py:"érqiě", hv:"nhi thả", pos:"liên từ", vi:"mà còn, hơn nữa",
      d:["这家酒店很便宜，而且离海边很近。","Zhè jiā jiǔdiàn hěn piányi, érqiě lí hǎibiān hěn jìn.","Khách sạn này rẻ, mà còn gần biển."] }
  ]
};

/* ---------- Nghe hiểu cho 4 đảo cũ ----------
   lines: [người nói, chữ Hán, pinyin, dịch]; N = người thông báo, A = nhân viên, B = khách.
   qs: câu hỏi trắc nghiệm bằng tiếng Việt, a = chỉ số đáp án đúng trong o. */
window.LISTEN = {
  t1: { title: "Khách gọi điện đặt phòng", scene: "Điện thoại reo ở quầy lễ tân khách sạn Hải Cảnh. Nghe cuộc gọi rồi trả lời câu hỏi.",
    lines: [
      ["B", "喂，你好，是海景酒店吗？我想订房间。", "Wéi, nǐ hǎo, shì Hǎijǐng Jiǔdiàn ma? Wǒ xiǎng dìng fángjiān.", "A lô, chào bạn, khách sạn Hải Cảnh phải không? Tôi muốn đặt phòng."],
      ["A", "您好，这里是海景酒店。请问您想订哪天的房间？", "Nín hǎo, zhèlǐ shì Hǎijǐng Jiǔdiàn. Qǐngwèn nín xiǎng dìng nǎ tiān de fángjiān?", "Xin chào, đây là khách sạn Hải Cảnh. Anh/chị muốn đặt phòng ngày nào ạ?"],
      ["B", "下个星期五，住两个晚上。要一个双床房。", "Xià ge xīngqīwǔ, zhù liǎng ge wǎnshang. Yào yí ge shuāngchuángfáng.", "Thứ Sáu tuần sau, ở hai đêm. Lấy một phòng hai giường."],
      ["A", "好的。双床房一晚一百二十万越南盾，含早餐。", "Hǎo de. Shuāngchuángfáng yì wǎn yìbǎi èrshí wàn Yuènándùn, hán zǎocān.", "Vâng. Phòng hai giường 1.200.000 đồng một đêm, có bữa sáng."],
      ["B", "可以。我们大概晚上十点才到，没问题吧？", "Kěyǐ. Wǒmen dàgài wǎnshang shí diǎn cái dào, méi wèntí ba?", "Được. Khoảng 10 giờ tối chúng tôi mới tới, không sao chứ?"],
      ["A", "没问题，我们前台二十四小时都有人。请问您贵姓？", "Méi wèntí, wǒmen qiántái èrshísì xiǎoshí dōu yǒu rén. Qǐngwèn nín guìxìng?", "Không sao ạ, quầy lễ tân có người 24 giờ. Xin hỏi anh/chị họ gì?"],
      ["B", "我姓王。", "Wǒ xìng Wáng.", "Tôi họ Vương."]
    ],
    qs: [
      { q: "Khách muốn nhận phòng ngày nào?", o: ["Thứ Sáu tuần sau", "Thứ Sáu tuần này", "Thứ Bảy tuần sau", "Chủ nhật tuần sau"], a: 0 },
      { q: "Khách ở mấy đêm?", o: ["1 đêm", "2 đêm", "3 đêm", "4 đêm"], a: 1 },
      { q: "Khách đặt loại phòng nào?", o: ["Phòng một giường lớn", "Phòng hai giường", "Phòng gia đình", "Phòng hướng biển"], a: 1 },
      { q: "Giá phòng một đêm là bao nhiêu?", o: ["1.200.000 đồng, có bữa sáng", "1.200.000 đồng, không có bữa sáng", "2.100.000 đồng, có bữa sáng", "120.000 đồng, có bữa sáng"], a: 0 },
      { q: "Vì sao khách hỏi “没问题吧”?", o: ["Vì muốn trả bằng thẻ", "Vì khoảng 10 giờ tối mới đến", "Vì muốn đổi phòng", "Vì không có hộ chiếu"], a: 1 }
    ] },
  t2: { title: "Thông báo trong nhà hàng", scene: "Buổi tối ở nhà hàng Việt Hương, loa phát thông báo cho thực khách.",
    lines: [
      ["N", "各位顾客，晚上好！欢迎光临越香餐厅。", "Gèwèi gùkè, wǎnshang hǎo! Huānyíng guānglín Yuèxiāng Cāntīng.", "Kính chào quý khách! Chào mừng quý khách đến nhà hàng Việt Hương."],
      ["N", "今天晚上的特价菜是烤鱼，每份只要二十五万越南盾。", "Jīntiān wǎnshang de tèjiàcài shì kǎoyú, měi fèn zhǐ yào èrshíwǔ wàn Yuènándùn.", "Món giá đặc biệt tối nay là cá nướng, mỗi phần chỉ 250.000 đồng."],
      ["N", "七点到八点，餐厅有越南传统音乐表演。", "Qī diǎn dào bā diǎn, cāntīng yǒu Yuènán chuántǒng yīnyuè biǎoyǎn.", "Từ 7 đến 8 giờ, nhà hàng có biểu diễn âm nhạc truyền thống Việt Nam."],
      ["N", "需要打包的客人，请告诉服务员。", "Xūyào dǎbāo de kèrén, qǐng gàosu fúwùyuán.", "Quý khách cần gói mang về xin báo với nhân viên phục vụ."],
      ["N", "祝您用餐愉快！", "Zhù nín yòngcān yúkuài!", "Chúc quý khách dùng bữa ngon miệng!"]
    ],
    qs: [
      { q: "Món giá đặc biệt tối nay là gì?", o: ["Phở bò", "Cá nướng", "Gà nướng", "Nem rán"], a: 1 },
      { q: "Một phần món đó giá bao nhiêu?", o: ["25.000 đồng", "205.000 đồng", "250.000 đồng", "520.000 đồng"], a: 2 },
      { q: "Từ 7 đến 8 giờ có gì?", o: ["Giảm giá đồ uống", "Biểu diễn nhạc truyền thống Việt Nam", "Nhà hàng tạm đóng cửa", "Bốc thăm trúng thưởng"], a: 1 },
      { q: "Muốn gói đồ ăn mang về thì làm gì?", o: ["Ra quầy thu ngân", "Gọi điện cho nhà hàng", "Báo với nhân viên phục vụ", "Tự lấy hộp ở cửa"], a: 2 }
    ] },
  t3: { title: "Khách gọi xuống lễ tân phàn nàn", scene: "Gần nửa đêm, khách phòng trên lầu gọi xuống quầy lễ tân.",
    lines: [
      ["B", "喂，前台吗？我是八零六房间的客人。", "Wéi, qiántái ma? Wǒ shì bā líng liù fángjiān de kèrén.", "A lô, lễ tân phải không? Tôi là khách phòng 806."],
      ["A", "您好，请问有什么可以帮您？", "Nín hǎo, qǐngwèn yǒu shénme kěyǐ bāng nín?", "Xin chào, tôi có thể giúp gì ạ?"],
      ["B", "房间的空调坏了，一点儿也不凉快。而且隔壁太吵了，我睡不着。", "Fángjiān de kōngtiáo huài le, yìdiǎnr yě bù liángkuai. Érqiě gébì tài chǎo le, wǒ shuì bu zháo.", "Điều hòa trong phòng hỏng rồi, chẳng mát chút nào. Mà phòng bên cạnh ồn quá, tôi không ngủ được."],
      ["A", "非常抱歉！我马上叫人去修空调。", "Fēicháng bàoqiàn! Wǒ mǎshàng jiào rén qù xiū kōngtiáo.", "Thành thật xin lỗi! Tôi cho người lên sửa điều hòa ngay."],
      ["B", "能不能给我换一个安静一点儿的房间？", "Néng bu néng gěi wǒ huàn yí ge ānjìng yìdiǎnr de fángjiān?", "Có thể đổi cho tôi phòng yên tĩnh hơn không?"],
      ["A", "可以。十楼还有一个房间，比较安静。十分钟后服务员会上去帮您搬行李。", "Kěyǐ. Shí lóu hái yǒu yí ge fángjiān, bǐjiào ānjìng. Shí fēnzhōng hòu fúwùyuán huì shàngqu bāng nín bān xíngli.", "Được ạ. Tầng 10 còn một phòng, khá yên tĩnh. 10 phút nữa nhân viên sẽ lên giúp anh/chị chuyển hành lý."]
    ],
    qs: [
      { q: "Khách ở phòng số mấy?", o: ["608", "806", "816", "860"], a: 1 },
      { q: "Khách gặp những vấn đề gì?", o: ["Phòng bẩn và không có nước nóng", "Điều hòa hỏng và mất thẻ phòng", "Điều hòa hỏng và phòng bên cạnh ồn", "Ti vi hỏng và phòng bên cạnh ồn"], a: 2 },
      { q: "Lễ tân giải quyết thế nào?", o: ["Giảm giá phòng", "Cho người sửa điều hòa và đổi sang phòng ở tầng 10", "Tặng bữa sáng miễn phí", "Đổi sang phòng ở tầng 8"], a: 1 },
      { q: "Bao lâu nữa nhân viên lên giúp chuyển hành lý?", o: ["5 phút", "10 phút", "15 phút", "30 phút"], a: 1 }
    ] },
  t4: { title: "Thông báo về giờ trả phòng", scene: "Thông báo phát trên loa ở sảnh khách sạn vào buổi sáng.",
    lines: [
      ["N", "各位客人请注意：本酒店的退房时间是中午十二点。", "Gèwèi kèrén qǐng zhùyì: běn jiǔdiàn de tuìfáng shíjiān shì zhōngwǔ shí'èr diǎn.", "Xin quý khách chú ý: giờ trả phòng của khách sạn là 12 giờ trưa."],
      ["N", "如果您需要延迟退房，请提前到前台办理。", "Rúguǒ nín xūyào yánchí tuìfáng, qǐng tíqián dào qiántái bànlǐ.", "Nếu quý khách cần trả phòng muộn, xin đến quầy lễ tân làm thủ tục trước."],
      ["N", "下午六点以前退房，加收半天房费；六点以后，加收一天房费。", "Xiàwǔ liù diǎn yǐqián tuìfáng, jiāshōu bàn tiān fángfèi; liù diǎn yǐhòu, jiāshōu yì tiān fángfèi.", "Trả phòng trước 6 giờ chiều phụ thu nửa ngày tiền phòng; sau 6 giờ phụ thu một ngày."],
      ["N", "酒店提供免费机场接送服务，需要的客人请提前一天预约。", "Jiǔdiàn tígōng miǎnfèi jīchǎng jiēsòng fúwù, xūyào de kèrén qǐng tíqián yì tiān yùyuē.", "Khách sạn có dịch vụ đưa đón sân bay miễn phí, quý khách có nhu cầu xin hẹn trước một ngày."],
      ["N", "谢谢您的配合，祝您旅途愉快！", "Xièxie nín de pèihé, zhù nín lǚtú yúkuài!", "Cảm ơn sự hợp tác của quý khách, chúc quý khách chuyến đi vui vẻ!"]
    ],
    qs: [
      { q: "Giờ trả phòng là mấy giờ?", o: ["11 giờ sáng", "12 giờ trưa", "2 giờ chiều", "6 giờ chiều"], a: 1 },
      { q: "Trả phòng trước 6 giờ chiều thì phụ thu bao nhiêu?", o: ["Không phụ thu", "Nửa ngày tiền phòng", "Một ngày tiền phòng", "100.000 đồng"], a: 1 },
      { q: "Muốn dùng xe đưa đón sân bay miễn phí thì cần làm gì?", o: ["Hẹn trước một ngày", "Hẹn trước hai tiếng", "Trả phí ở quầy lễ tân", "Tự gọi taxi"], a: 0 },
      { q: "“延迟退房” nghĩa là gì?", o: ["Trả phòng sớm", "Hủy đặt phòng", "Trả phòng muộn", "Đổi phòng"], a: 2 }
    ] }
};

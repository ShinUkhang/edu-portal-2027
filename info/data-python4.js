// 3단원 파이썬 15~17차시 — data-python3.js 다음에 불러온다. (교과서 원문·그림 미포함)
(() => {
  const D = window.INFO;

  D.pythonHours[14] = ['파일입출력', 'pp. 123~125', 'p15'];
  D.pythonHours[15] = ['클래스와 객체', 'pp. 146~149', 'p16'];
  D.pythonHours[16] = ['협력 프로그래밍: 숫자 야구', 'pp. 150~153', 'p17'];

  D.principles.push(
    ['사라질 것과 남길 것 나누기', '변수는 프로그램이 끝나면 사라지고 파일은 남습니다. 무엇을 남길지, 덮어쓸지 이어 쓸지 먼저 정합니다.', '파이썬 15차시'],
    ['데이터와 할 일을 한데 묶기', '값과 그 값을 다루는 일을 한 덩어리로 묶으면, 같은 것을 여러 개 만들어도 서로 섞이지 않습니다.', '파이썬 16차시'],
    ['작은 조각부터 시험하기', '답을 아는 문제로 조각을 하나씩 시험한 뒤 합칩니다. 틀렸을 때 어느 조각을 볼지 바로 알 수 있습니다.', '파이썬 17차시']
  );

  Object.assign(D.lessons, {
    p15: {
      more: [['단어장.txt에 "apple,사과"처럼 한 줄에 하나씩 저장하고, 파일을 읽어 뜻을 묻는 퀴즈를 만들어 보자.', 'for line in f: 안에서 word, mean = line.strip().split(",")로 나누고, input(word + "의 뜻: ")이 mean과 같은지 비교한다.'], ['쓰기로 열어 지워진 내용은 되살릴 수 있을까? 지우기 전에 막는 방법을 생각해 보자.', '프로그램만으로는 되살릴 수 없다. 원본을 읽어 다른 이름의 파일에 먼저 복사해 두거나, 새로 만들 때만 열리는 "x" 모드를 쓴다.']],
      track: '파이썬', no: 15, title: '파일입출력', pages: 'pp. 123~125', std: ['[12정03-05]'],
      question: '프로그램을 껐다 켜도 어제의 기록이 남아 있으려면?',
      goals: ['읽기, 쓰기, 추가 모드의 차이를 알고 상황에 맞게 고를 수 있다.', '파일에 저장한 데이터를 한 줄씩 읽어 계산할 수 있다.'],
      thinking: '사라질 것과 남길 것 나누기',
      timeline: [
        ['도입 (5분)', '게임을 끄면 사라지는 것과 남는 것 말해 보기'],
        ['예측·실행 (20분)', '파일 실험실에서 세 모드 써 보기, 코드 1, 2의 결과 예측하기'],
        ['수정·만들기 (18분)', '코드 3으로 한 줄 평 기록장 만들고 두 번 이상 실행하기'],
        ['정리 (7분)', '코드 검증 카드와 확인 문제 풀기']
      ],
      concepts: [
        ['열기 → 읽기나 쓰기 → 닫기', 'open()으로 열고 close()로 닫습니다. with로 열면 들여쓴 부분이 끝날 때 저절로 닫힙니다.'],
        ['세 가지 모드', '"r"은 읽기, "w"는 새로 쓰기, "a"는 맨 뒤에 이어 쓰기. "w"로 열면 있던 내용이 모두 지워집니다.'],
        ['읽는 방법', 'read()는 전부, readline()은 한 줄, readlines()는 남은 줄을 모두 리스트로 돌려줍니다. 읽은 자리는 기억됩니다.'],
        ['파일에서 읽으면 모두 문자열', '"82\\n"처럼 줄 바꿈까지 들어옵니다. strip()으로 떼고 int()로 바꿔야 계산할 수 있습니다.']
      ],
      labs: ['filebox'],
      code: [
        ['예측하기', '몇 줄이 나올까요? write()는 print()와 무엇이 다를까요?', 'f = open("memo.txt", "w", encoding="utf-8")\nf.write("사과")\nf.write("우유\\n")\nf.write("빵\\n")\nf.close()\n\nf = open("memo.txt", "r", encoding="utf-8")\nprint(f.read())\nf.close()', '사과우유 / 빵, 그리고 빈 줄 하나. write()는 줄을 저절로 바꾸지 않으므로 \\n을 직접 넣습니다. 마지막 빈 줄은 파일 끝의 \\n 뒤에 print()가 한 번 더 줄을 바꾸어 생깁니다.'],
        ['추적하기', 'f.readline()을 한 번 부른 까닭은 무엇일까요? 이 줄을 지우면 어떤 오류가 날까요?', 'with open("score.csv", "w", encoding="utf-8") as f:\n    f.write("이름,점수\\n가온,82\\n나래,95\\n다솜,78\\n")\n\nwith open("score.csv", "r", encoding="utf-8") as f:\n    f.readline()\n    total = 0\n    for line in f:\n        name, score = line.strip().split(",")\n        total = total + int(score)\n        print(name, score)\nprint("평균:", total / 3)', '가온 82 / 나래 95 / 다솜 78 / 평균: 85.0. readline()으로 제목 줄을 읽어 넘겼습니다. 지우면 int("점수")를 하게 되어 ValueError가 납니다. 파일에서 읽은 82는 숫자가 아니라 문자열이라 int()가 필요합니다.'],
        ['만들기', '두 번 이상 실행해 기록이 쌓이는지 확인하고, 기록이 모두 몇 개인지도 출력해 보세요.', 'title = input("책 제목: ")\nreview = input("한 줄 평: ")\n\nwith open("review.txt", "a", encoding="utf-8") as f:\n    f.write(f"{title}: {review}\\n")\n\nwith open("review.txt", "r", encoding="utf-8") as f:\n    for line in f:\n        print(line.strip())', '실행할 때마다 한 줄씩 늘어납니다. "a"로 열었기 때문입니다. 개수는 for 앞에 count = 0, 안에 count = count + 1을 넣거나, lines = f.readlines()로 읽어 len(lines)를 출력합니다. 이 페이지에서 만든 파일은 새로 고치면 사라집니다.']
      ],
      guides: [
        ['내 컴퓨터에서 진짜 파일 확인하기', ['코드 1을 IDLE이나 코랩에 옮겨 실행한다.', 'IDLE은 코드를 저장한 폴더에서, 코랩은 왼쪽 폴더 그림에서 memo.txt를 찾는다.', '메모장으로 열어 내용을 한 줄 고치고 저장한다.', '파일을 읽는 부분만 다시 실행해 고친 내용이 나오는지 본다.'], '이 페이지의 코드는 브라우저 안의 연습용 공간에 파일을 만들므로 컴퓨터에는 남지 않습니다. 코랩의 파일도 연결이 끊기면 사라지니 필요하면 내려받으세요.']
      ],
      claim: { text: '이틀치 기록을 차례로 저장했으니까, 파일을 읽으면 월요일과 화요일이 모두 나와.', code: 'with open("diary.txt", "w", encoding="utf-8") as f:\n    f.write("월요일: 비\\n")\n\nwith open("diary.txt", "w", encoding="utf-8") as f:\n    f.write("화요일: 맑음\\n")\n\nwith open("diary.txt", "r", encoding="utf-8") as f:\n    print(f.read())', answer: '틀린 설명입니다. 화요일만 나옵니다. 두 번째로 "w"를 쓸 때 월요일의 기록이 지워졌습니다. 오류도 나지 않아 더 위험합니다. 두 번째 "w"를 "a"로 바꾸면 이틀치가 모두 남습니다.' },
      quiz: [
        { q: '날마다 측정한 기온을 temp.txt의 맨 뒤에 한 줄씩 더하려고 한다. 알맞은 모드는?', o: ['"r"', '"w"', '"a"', '아무 모드나 같다'], a: 2, e: '"a"는 있던 내용을 그대로 두고 맨 뒤에 이어 씁니다. "w"로 열면 어제까지의 기록이 지워집니다.' },
        { q: '파일에서 읽은 줄이 "15\\n"이다. 여기에 5를 더해 20을 얻으려면?', o: ['line + 5', 'int(line) + 5', 'line + "5"', 'print(line) + 5'], a: 1, e: '읽은 값은 문자열이므로 int()로 바꿔야 합니다. int()는 앞뒤의 빈칸과 줄 바꿈을 무시합니다.' }
      ],
      sheet: [
        ['세 모드 "r", "w", "a"로 열었을 때 원래 있던 내용이 어떻게 되는지 표로 정리해 보자.', 'r: 그대로, 읽기만 함 / w: 모두 지워지고 새로 씀 / a: 그대로 두고 맨 뒤에 이어 씀', 4],
        ['코드 2에서 line의 값이 "나래,95\\n"일 때, strip()과 split(",")을 거치며 어떻게 바뀌는지 차례로 써 보자.', '"나래,95\\n" → "나래,95" → ["나래", "95"] → name은 "나래", score는 "95"(문자열)', 4],
        ['파일에 저장하면 편리한 우리 생활의 기록을 하나 고르고, 한 줄에 무엇을 적을지와 어떤 모드를 쓸지 정해 보자.', '예: 용돈 기록장. 한 줄에 날짜, 쓴 곳, 금액. 기록할 때는 "a", 합계를 낼 때는 "r"', 5]
      ],
      tip: '확인할 곳이 있습니다. ① p. 123 PPT 7번 슬라이드에 write()가 wirte()로 잘못 적혀 있습니다. 같은 표는 readline()을 "다음 줄로 이동한다"고만 설명하는데, 한 줄을 읽어 돌려주고 위치도 옮깁니다. ② 교과서 코드에는 encoding이 없습니다. 윈도우의 IDLE에서 만든 파일을 다른 곳에서 열면 한글이 깨질 수 있어, 이 페이지는 encoding="utf-8"을 썼습니다. ③ p. 124의 물품 보관함 파일은 encoding="euc-kr"이 맞습니다. 다만 위치 칸 안에 쉼표가 있어 split(",")으로 나누면 위치가 두 조각이 됩니다(PPT의 출력 결과에도 그렇게 나옵니다). 제대로 나누려면 import csv 뒤에 csv.reader(file)을 씁니다. ④ p. 125의 함수는 8차시에서 이미 배웠으므로 내장 함수와 외장 함수의 차이만 짚으면 됩니다.'
    },
    p16: {
      more: [['print(a)처럼 물병 객체를 그대로 출력하면 무엇이 나올까? "가온의 물병 500mL"가 나오게 해 보자.', '<__main__.Bottle object at 0x…>처럼 나온다. 클래스에 def __str__(self): return f"{self.owner}의 물병 {self.amount}mL"를 넣으면 된다.'], ['물병 객체를 여러 개 담은 리스트에서 남은 물의 합계를 구해 보자.', 'bottles = [a, b]로 두고 for x in bottles: total = total + x.amount. 객체도 다른 값처럼 리스트에 담을 수 있다.']],
      track: '파이썬', no: 16, title: '클래스와 객체', pages: 'pp. 146~149', std: ['[12정03-08]'],
      question: '게임에 몬스터가 100마리 나온다. 코드도 100번 써야 할까?',
      goals: ['클래스와 객체, 속성과 메소드의 뜻을 코드에서 찾아 설명할 수 있다.', '클래스를 정의하고 객체를 여러 개 만들어 쓸 수 있다.'],
      thinking: '데이터와 할 일을 한데 묶기',
      timeline: [
        ['도입 (5분)', '붕어빵 틀과 붕어빵으로 설계도와 실물 구별하기'],
        ['예측·실행 (22분)', '물병 실험실, 코드 1, 2에서 self가 누구인지 찾기'],
        ['수정·만들기 (16분)', '코드 3의 캐릭터에 회복하는 메소드 더하기'],
        ['정리 (7분)', '코드 검증 카드와 확인 문제 풀기']
      ],
      concepts: [
        ['클래스와 객체', '클래스는 설계도, 객체는 설계도로 만든 실물입니다. 하나의 클래스로 객체를 몇 개든 만들 수 있습니다.'],
        ['속성', '객체가 가진 데이터. a.amount처럼 점을 찍어 꺼냅니다. 같은 클래스라도 객체마다 값이 다릅니다.'],
        ['메소드', '클래스 안에 만든 함수로 객체가 할 수 있는 일입니다. a.drink(100)처럼 부릅니다.'],
        ['__init__과 self', '__init__은 객체를 만들 때 저절로 불려 속성을 채웁니다. self는 "지금 이 일을 하는 객체 자신"입니다.']
      ],
      labs: ['objects'],
      code: [
        ['예측하기', '같은 설계도로 만든 물병 두 개입니다. a가 물을 마시면 b는 어떻게 될까요?', 'class Bottle:\n    def __init__(self, owner, amount):\n        self.owner = owner\n        self.amount = amount\n\n    def drink(self, ml):\n        self.amount = self.amount - ml\n\na = Bottle("가온", 500)\nb = Bottle("나래", 300)\na.drink(100)\nprint(a.owner, a.amount)\nprint(b.owner, b.amount)', '가온 400 / 나래 300. a.drink(100)에서 self는 a이므로 a의 amount만 줄어듭니다. 괄호 안에 self 자리의 값은 쓰지 않습니다. 파이썬이 a를 넣어 줍니다.'],
        ['추적하기', '우산 대여소입니다. self.user의 값이 어떻게 바뀌는지 줄마다 적어 보세요.', 'class Umbrella:\n    def __init__(self, number):\n        self.number = number\n        self.user = None\n\n    def lend(self, name):\n        if self.user is None:\n            self.user = name\n            return f"{self.number}번 우산 대여: {name}"\n        return f"{self.number}번 우산은 대여 중: {self.user}"\n\n    def give_back(self):\n        self.user = None\n\nu1 = Umbrella(1)\nprint(u1.lend("가온"))\nprint(u1.lend("나래"))\nu1.give_back()\nprint(u1.lend("나래"))', '1번 우산 대여: 가온 / 1번 우산은 대여 중: 가온 / 1번 우산 대여: 나래. user는 None → 가온 → 가온 → None → 나래로 바뀝니다. 객체가 자기 상태를 기억하고 있어서, 빌려줄 수 있는지 스스로 판단합니다.'],
        ['만들기', '체력을 채우는 heal 메소드를 더해 보세요. 체력은 100을 넘지 않아야 합니다.', 'class Character:\n    def __init__(self, name):\n        self.name = name\n        self.hp = 100\n\n    def hit(self, damage):\n        self.hp = max(0, self.hp - damage)\n\n    def info(self):\n        return f"{self.name} 체력 {self.hp}"\n\nhero = Character("용사")\nmonster = Character("몬스터")\nmonster.hit(130)\nhero.hit(45)\nprint(hero.info())\nprint(monster.info())', '처음 결과는 용사 체력 55 / 몬스터 체력 0입니다. 예: def heal(self, amount): self.hp = min(100, self.hp + amount). hero.heal(80)을 부르면 135가 아니라 100이 됩니다. 몬스터 100마리는 [Character(f"몬스터{i}") for i in range(100)]이면 됩니다.']
      ],
      claim: { text: 'b = a로 물병을 하나 더 복사했으니까, b가 마셔도 a의 물은 500 그대로야.', code: 'class Bottle:\n    def __init__(self, owner, amount):\n        self.owner = owner\n        self.amount = amount\n\n    def drink(self, ml):\n        self.amount = self.amount - ml\n\na = Bottle("가온", 500)\nb = a\nb.drink(100)\nprint(a.amount)', answer: '틀린 설명입니다. 400이 나옵니다. b = a는 새 물병을 만들지 않고 같은 물병에 이름표를 하나 더 붙입니다. 물병을 하나 더 만들려면 b = Bottle("가온", 500)처럼 클래스를 다시 불러야 합니다.' },
      quiz: [
        { q: 'dog1 = Dog("콩이"), dog2 = Dog("보리")에 대한 설명으로 옳은 것은?', o: ['Dog가 객체이고 dog1이 클래스이다', 'Dog 하나로 객체 두 개를 만들었다', 'dog1의 이름을 바꾸면 dog2의 이름도 바뀐다', '객체를 만들 때마다 class Dog:를 다시 써야 한다'], a: 1, e: 'Dog는 설계도인 클래스이고, dog1과 dog2는 서로 다른 객체입니다.' },
        { q: '객체를 만들 때 저절로 불려 속성의 처음 값을 정하는 메소드는?', o: ['__str__', '__init__', 'print', 'self'], a: 1, e: '__init__을 생성자라고 부릅니다. self는 메소드가 아니라 객체 자신을 가리키는 매개변수입니다.' }
      ],
      sheet: [
        ['음료 자판기를 클래스로 만든다면 어떤 속성과 메소드가 필요할지 세 가지씩 써 보자.', '예: 속성 - 음료 이름, 남은 개수, 넣은 돈 / 메소드 - 돈 넣기, 음료 고르기, 거스름돈 주기', 5],
        ['코드 1에서 클래스 이름, 객체, 속성, 메소드에 해당하는 것을 찾아 써 보자.', '클래스: Bottle / 객체: a, b / 속성: owner, amount / 메소드: __init__, drink', 4],
        ['학생 30명의 이름과 점수를 리스트 두 개로 다룰 때와 Student 객체 30개로 다룰 때를 비교해 보자.', '예: 리스트 두 개는 한쪽만 정렬하거나 지우면 이름과 점수가 어긋난다. 객체는 이름과 점수가 늘 함께 다닌다. 간단히 합계만 낼 때는 리스트가 더 짧다.', 5]
      ],
      tip: '출판사 소스 코드에서 고쳐 써야 할 곳이 있습니다. ① 149쪽 "메소드 예제" 파일은 속성을 publish_year로 만들고 self.year를 출력해 AttributeError가 납니다. self.publish_year로 고치세요. ② 149쪽 대여 예제 파일은 b1 = Book(…)부터 아래의 시험 코드가 rent_book 안으로 들여쓰기되어 있어 실행해도 아무것도 나오지 않습니다. 맨 왼쪽으로 옮기면 됩니다. ③ 출판 뒤 지난 햇수를 구하는 예제의 104는 2023년에 실행한 결과입니다. 2027년에는 108이 나옵니다. ④ 교과서의 대여 예제에는 반납하기가 없습니다. 코드 2의 give_back을 본떠 return_book을 만들게 하면 좋은 확장 활동이 됩니다. p. 148의 첫 예제처럼 __init__ 없이 속성을 쓰는 방법은 읽고 넘어가고, __init__을 기본으로 삼아 주세요.'
    },
    p17: {
      more: [['첫 추측 "012"의 결과가 0 스트라이크 0 볼이었다. 남은 후보는 몇 개일까?', '7 × 6 × 5 = 210개. 처음의 720개에서 크게 줄어든다. 실험실의 "남은 후보 수 보기"로 확인할 수 있다.'], ['맞힌 뒤 횟수를 record.txt에 이어 쓰고, 지금까지의 가장 적은 횟수를 보여 주게 해 보자.', '15차시의 "a" 모드로 count를 한 줄씩 쓴다. 읽을 때는 [int(line) for line in f]로 바꾸고 min()을 쓴다.']],
      track: '파이썬', no: 17, title: '협력 프로그래밍: 숫자 야구', pages: 'pp. 150~153', std: ['[12정03-09]', '[12정03-10]'],
      question: '혼자 짜면 한 시간 걸리는 게임을 둘이 함께 만들면 무엇이 좋아질까?',
      goals: ['문제를 작은 함수와 클래스로 나누고 답을 아는 값으로 시험할 수 있다.', '운전자와 길잡이 역할을 바꾸어 가며 프로그램을 함께 완성할 수 있다.'],
      thinking: '작은 조각부터 시험하기',
      timeline: [
        ['도입 (8분)', '숫자 야구 실험실: 판정 연습 세 번, 게임 한 판'],
        ['나누기·예측 (12분)', '네 조각으로 나누기, 코드 1로 판정 함수 시험하기, 코드 2 추적하기'],
        ['함께 만들기 (22분)', '짝 프로그래밍으로 코드 3 고치기. 7분마다 역할 바꾸기'],
        ['공유·정리 (8분)', '다른 짝의 게임 해 보기, 코드 검증 카드, 확인 문제']
      ],
      concepts: [
        ['스트라이크와 볼', '숫자와 자리가 모두 맞으면 스트라이크, 숫자는 있지만 자리가 다르면 볼입니다.'],
        ['네 조각으로 나누기', '정답 만들기, 추측 입력받기, 판정하기, 끝났는지 확인하기. 조각마다 함수나 메소드로 만듭니다.'],
        ['짝 프로그래밍', '운전자는 코드를 쓰고 길잡이는 다음 할 일과 틀린 곳을 살핍니다. 정한 시간마다 역할을 바꿉니다.'],
        ['시험표', '넣을 값과 나와야 할 결과를 코드보다 먼저 적어 둡니다. 함수를 고칠 때마다 다시 시험합니다.']
      ],
      labs: ['baseball'],
      guides: [
        ['짝 프로그래밍 (22분)', ['두 사람이 컴퓨터 한 대를 쓴다. 먼저 운전자와 길잡이를 정한다.', '길잡이가 "잘못된 입력 막기"처럼 할 일 하나를 말로 설명하고, 운전자가 코드로 쓴다.', '7분마다 역할을 바꾼다. 바꾸기 전에 반드시 한 번 실행한다.', '마지막 1분에 함께 만든 것과 남은 문제를 활동지에 적는다.'], '길잡이는 키보드에 손을 대지 않고 말로만 돕습니다. "왜 이렇게 썼어?"라고 묻는 것이 길잡이의 가장 중요한 일입니다.'],
        ['세 명이 할 때', ['세 번째 사람은 시험 담당을 맡는다.', '시험 담당은 "12", "1a3", "555"처럼 프로그램을 곤란하게 할 값을 찾아 적는다.', '역할은 운전자 → 길잡이 → 시험 담당 순서로 돈다.'], '평가할 때는 결과물의 화려함보다 역할을 바꾼 기록과 시험표를 봅니다.']
      ],
      code: [
        ['예측하기', '정답은 4, 8, 6입니다. 세 줄의 결과를 실험실의 규칙대로 먼저 써 보세요.', 'def judge(secret, guess):\n    strike = 0\n    ball = 0\n    for i in range(3):\n        if guess[i] == secret[i]:\n            strike = strike + 1\n        elif guess[i] in secret:\n            ball = ball + 1\n    return strike, ball\n\nprint(judge([4, 8, 6], [4, 6, 1]))\nprint(judge([4, 8, 6], [8, 6, 4]))\nprint(judge([4, 8, 6], [4, 8, 6]))', '(1, 1) / (0, 3) / (3, 0). 괄호 안은 (스트라이크, 볼)입니다. 답을 아는 값으로 먼저 시험했으므로 이 함수는 믿고 쓸 수 있습니다.'],
        ['추적하기', '판정 함수를 클래스 안에 넣었습니다. count는 언제 늘어나고, 반복은 언제 끝날까요?', 'class Game:\n    def __init__(self, secret):\n        self.secret = secret\n        self.count = 0\n\n    def turn(self, text):\n        self.count = self.count + 1\n        guess = [int(x) for x in text]\n        strike = 0\n        ball = 0\n        for i in range(3):\n            if guess[i] == self.secret[i]:\n                strike = strike + 1\n            elif guess[i] in self.secret:\n                ball = ball + 1\n        print(text, strike, "스트라이크", ball, "볼")\n        return strike == 3\n\ngame = Game([4, 8, 6])\nfor text in ["481", "846", "486", "123"]:\n    if game.turn(text):\n        print(game.count, "번 만에 성공")\n        break', '481 2 스트라이크 0 볼 / 846 1 스트라이크 2 볼 / 486 3 스트라이크 0 볼 / 3 번 만에 성공. turn()을 부를 때마다 count가 1씩 늘고, 3 스트라이크이면 True를 돌려주어 break로 끝납니다. 그래서 123은 판정하지 않습니다.'],
        ['함께 만들기', '게임이 됩니다! 그런데 "12"나 "555"를 넣으면 어떻게 될까요? 잘못된 입력을 막아 보세요.', 'import random\n\ndef judge(secret, guess):\n    strike = 0\n    ball = 0\n    for i in range(3):\n        if guess[i] == secret[i]:\n            strike = strike + 1\n        elif guess[i] in secret:\n            ball = ball + 1\n    return strike, ball\n\nsecret = random.sample(range(10), 3)\ncount = 0\nwhile True:\n    text = input("서로 다른 숫자 3개 (그만하려면 q): ")\n    if text == "q":\n        print("정답은", secret)\n        break\n    guess = [int(x) for x in text]\n    count = count + 1\n    strike, ball = judge(secret, guess)\n    print(strike, "스트라이크", ball, "볼")\n    if strike == 3:\n        print(count, "번 만에 성공!")\n        break', '"12"는 세 번째 숫자가 없어 IndexError가 납니다. "1234"는 앞의 세 자리만 보고 넘어갑니다. "555"는 숫자 하나로 볼을 여러 번 얻는 반칙이 됩니다. guess를 만들기 전에 if len(text) != 3 or not text.isdigit() or len(set(text)) != 3: print("다시 입력하세요")와 continue를 넣습니다. count를 올리기 전에 막아야 횟수에 들어가지 않습니다.']
      ],
      claim: { text: '숫자가 들어 있는지부터 확인하고, 그다음에 자리까지 같은지 보면 돼. 순서만 바꾼 거라 결과는 같아.', code: 'def judge(secret, guess):\n    strike = 0\n    ball = 0\n    for i in range(3):\n        if guess[i] in secret:\n            ball = ball + 1\n        elif guess[i] == secret[i]:\n            strike = strike + 1\n    return strike, ball\n\nprint(judge([4, 8, 6], [4, 8, 6]))', answer: '틀린 설명입니다. 정답을 넣었는데 (0, 3)이 나옵니다. 자리까지 같은 숫자는 당연히 정답에 들어 있으므로 첫 조건에서 모두 볼로 세고, elif까지 가지 않습니다. 더 좁은 조건(자리까지 같다)을 먼저 확인해야 합니다.' },
      quiz: [
        { q: '정답이 5, 0, 2일 때 2, 0, 7을 추측했다. 판정은?', o: ['1 스트라이크 0 볼', '1 스트라이크 1 볼', '0 스트라이크 2 볼', '2 스트라이크 0 볼'], a: 1, e: '0은 자리까지 맞아 스트라이크, 2는 자리가 달라 볼, 7은 정답에 없습니다.' },
        { q: '짝 프로그래밍에서 길잡이가 할 일로 알맞은 것은?', o: ['운전자가 끝낼 때까지 기다린다', '다른 컴퓨터에서 따로 만든다', '코드를 살피며 다음 할 일과 틀린 곳을 말해 준다', '운전자의 키보드를 대신 두드린다'], a: 2, e: '길잡이는 한 걸음 떨어져 전체를 보며 말로 돕습니다. 시간이 되면 역할을 바꿉니다.' }
      ],
      sheet: [
        ['시험표를 완성해 보자. 정답이 7, 3, 9일 때 ① 7 9 1, ② 3 9 7, ③ 0 1 2의 판정은?', '① 1 스트라이크 1 볼 ② 0 스트라이크 3 볼 ③ 0 스트라이크 0 볼', 3],
        ['잘못된 입력의 예를 세 가지 쓰고, 프로그램이 어떻게 대답해야 할지 정해 보자.', '예: "12"(세 자리가 아님), "a12"(숫자가 아님), "550"(같은 숫자가 있음) → "서로 다른 숫자 3개를 쓰세요"라고 알리고 횟수는 올리지 않는다.', 5],
        ['내가 맡은 역할과 한 일, 짝이 찾아 준 오류나 좋은 생각, 다음에 고치고 싶은 점을 써 보자.', '(각자 기록) 역할을 바꾼 시각, 구체적인 오류나 제안, 고칠 점이 들어 있는지 확인한다.', 7]
      ],
      tip: '출판사 자료를 그대로 쓰면 막히는 곳이 있습니다. ① 150쪽 소스 코드는 판정할 때 print(self.numbers)로 정답을 보여 줍니다. 시험할 때만 쓰고 지우세요. ② 같은 코드의 check_gameover는 return True가 for 안에 있어 첫 번째 사람만 확인하고 끝납니다. 두 번째 사람만 맞히면 승리한 사람의 이름이 나오지 않고, 실행 예시 2처럼 두 명이 함께 이기는 결과도 나오지 않습니다. 마지막 줄 긋기와 return True를 for 밖으로 옮기세요. ③ PPT 18번 슬라이드의 f\'\\n\\n{\'<GAME OVER>\':^40}\'은 같은 따옴표를 겹쳐 써서 파이썬 3.11까지는 오류가 납니다. 안쪽을 큰따옴표로 바꾸세요. ④ 교과서의 게임은 사람마다 자기 숫자가 따로 있고, 숫자를 띄어서 입력합니다. 이 페이지는 정답이 하나이고 붙여서 입력하므로 차이를 먼저 말해 주세요. 시간이 모자라면 코드 3의 잘못된 입력 막기 한 가지만 공통 목표로 하고, 여러 명이 하는 게임(교과서 p. 151)과 영화 클래스(p. 153)는 일찍 끝난 짝에게 주세요.'
    }
  });
})();

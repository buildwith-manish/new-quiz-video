# Source of the Odd One Out voiceover lines. Edit here, then: python3 scripts/odd_voice_script.py
import csv,re
L=[]
def add(i,*p): L.append((i,p))
add('hook',('excited','Forty-five puzzles. Spot every odd one!'))
add('hook_alt1',('playful','Only sharp eyes get all forty-five.'))
add('hook_alt2',('playful','One tile is lying. Find it.'))
levels={2:'Level two. More tiles. Stay sharp!',3:'Level three. Sixteen tiles now.',4:'Level four. Twenty tiles. Focus!',5:'Final level. Twenty-four tiles!'}
tone={2:'warm',3:'warm',4:'serious',5:'serious'}
Q='''Spot the odd apple!|Green!|Easy start.
Check these cars.|No wheel!|Going nowhere.
Cats next. Look closely.|Sleepy cat!|Nap time.
One sun is different.|Sad sun!|Cheer up.
Balloons up!|Orange!|Stands right out.
Watch the fish.|Wrong way!|Turn around, buddy.
Look at these houses.|No door!|How rude.
Ice cream time.|Extra scoop!|Lucky you.
Last one of level one.|Flipped handle!|Sneaky.
Check the cupcakes.|No cherry!|Who ate it?
Look at every puppy.|No collar!|Runaway pup.
Robots, line up.|One antenna!|Bad signal.
Watch those wings.|No white spots!|Gone missing.
Pizza night!|Missing slice!|Who took it?
Ready for launch?|No window!|Enjoy the view.
Frogs now. Look sharp.|Tongue out!|So cheeky.
Count the jewels.|Missing jewel!|Call security.
Look beyond the wheels.|No seat!|Ouch.
Clocks. Check the time.|Wrong time!|Running late.
Panda patrol.|A wink!|Saw that.
Check every star point.|Blunt point!|Still shining.
Who's the odd owl?|Long beak!|Quite a nose.
Cookie check.|Extra chips!|Yes please.
Teapots. Look carefully.|Short spout!|Tiny pour.
Penguins on parade.|Different feet!|Happy feet.
Keys next.|Extra tooth!|Wrong lock.
Don't get pricked.|Low arm!|Sharp eyes.
Busy bees. Look close.|Missing stripe!|Buzz off.
Look these lions over.|Fewer whiskers!|Bad haircut.
Burgers. Stay focused.|Fewer seeds!|Tiny detail.
Tune in to this.|Missing peg!|Out of tune.
Slow down for turtles.|Golden patch!|Very fancy.
Smile for the camera.|No flash!|Too dark.
Now it gets tiny.|Fewer seeds!|Brilliant spot.
Check every lace.|Different laces!|So tricky.
Backpacks. Details matter.|No zip pull!|Stuck shut.
One snowman is different.|Missing button!|Chilly.
Foxes. Trust nothing.|White ear tip!|Very sly.
Every sprinkle counts.|Purple sprinkles!|Tasty spot.
Koalas. Look very closely.|Small nose!|Cute though.
Lamps next.|Tilted shade!|Bit wonky.
Make a wish. Search.|Short candle!|Burning fast.
All aboard!|Diamond window!|Fancy ride.
Parrots. Check the feathers.|Red feather!|What a catch.
Last puzzle. Make it count.|Bigger ear cup!|You made it.'''.split('\n')
assert len(Q)==45
B={1:['Bonus round! Memorise these pictures.','Which one vanished?','The house!|Did you remember?'],
2:['Bonus round! Follow the star.','Which cup: one, two, three?','Cup two!|Good eyes.'],
3:['Bonus round! Count only the bees.','How many bees?','Seven!|Buzzing brilliant.'],
4:['Bonus round! Find the only pair.',None,'Two stars!|Perfect match.'],
5:['Bonus round! Name this scrambled picture.',None,'A parrot!|Comment your score!']}
for n,row in enumerate(Q,1):
    lv=(n-1)//9+1
    if (n-1)%9==0 and lv>1: add(f'l{lv}_intro',(tone[lv],levels[lv]))
    r,a,q=row.split('|')
    add(f'q{n:02d}_read',('curious' if lv>3 else 'cheerful',r))
    add(f'q{n:02d}_reveal',('excited',a),('playful',q))
    if n%9==0:
        i,ask,rev=B[lv]; add(f'b{lv}_intro',('excited',i))
        if ask: add(f'b{lv}_ask',('curious',ask))
        a,q=rev.split('|'); add(f'b{lv}_reveal',('excited',a),('playful',q))
import os
os.chdir(os.path.join(os.path.dirname(__file__),'..'))
os.makedirs('docs',exist_ok=True)
with open('public/voiceover-odd/lines.csv','w',newline='') as f:
    w=csv.writer(f,lineterminator='\n'); w.writerow(['id','text'])
    for i,p in L: w.writerow([i,' '.join(t for _,t in p)])
with open('docs/odd-voiceover.txt','w') as f:
    f.write(''.join(' '.join(f'[{g}] {t}' for g,t in p)+'\n' for _,p in L))
print(f'{len(L)} lines')

<template>
  <div class="bg-tri" aria-hidden="true">
    <span v-for="t in tris" :key="t.id" class="tri" :style="t.style">▲</span>
  </div>
</template>

<script setup>
const props = defineProps({
  dark: Boolean,
})

const tris = [
  { id:1,  style: { top:'6%',  left:'8%',   fontSize:'80px',  opacity:'.06',  transform:'rotate(-18deg)' } },
  { id:2,  style: { top:'14%', right:'6%',  fontSize:'56px',  opacity:'.05',  transform:'rotate(12deg)'  } },
  { id:3,  style: { top:'38%', left:'3%',   fontSize:'40px',  opacity:'.04',  transform:'rotate(6deg)'   } },
  { id:4,  style: { top:'50%', right:'12%', fontSize:'100px', opacity:'.04',  transform:'rotate(-8deg)'  } },
  { id:5,  style: { top:'70%', left:'20%',  fontSize:'48px',  opacity:'.05',  transform:'rotate(22deg)'  } },
  { id:6,  style: { top:'82%', right:'5%',  fontSize:'62px',  opacity:'.04',  transform:'rotate(-5deg)'  } },
  { id:7,  style: { top:'24%', left:'45%',  fontSize:'32px',  opacity:'.03',  transform:'rotate(45deg)'  } },
  { id:8,  style: { top:'60%', left:'62%',  fontSize:'72px',  opacity:'.04',  transform:'rotate(-30deg)' } },
]
</script>

<style scoped>
.bg-tri {
  position: absolute;
  inset: 0;
  pointer-events: none;
  overflow: hidden;
  z-index: 0;
}
.tri {
  position: absolute;
  line-height: 1;
  color: v-bind("props.dark ? '#ffffff' : '#1a1a1a'");
  user-select: none;
}
</style>

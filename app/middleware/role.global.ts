// Simulated sign-in: pages for data providers (/publish) and the platform administration (/quality)
// need a matching role.
// Without it, the user is sent to /sign-in and returns to the requested page after choosing a role.
export default defineNuxtRouteMiddleware((to) => {
  const { canAccess } = usePrototype()

  if (!canAccess(to.path)) {
    return navigateTo({ path: '/sign-in', query: { redirect: to.fullPath } })
  }
})

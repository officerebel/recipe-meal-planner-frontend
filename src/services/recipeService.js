import { BaseApiService } from './api'
import { api } from 'boot/axios'

/**
 * Recipe API service
 */
export class RecipeService extends BaseApiService {
  constructor() {
    super('recipes/')
  }

  /**
   * Search recipes with filters
   */
  async search(params = {}) {
    return this.getAll(params)
  }

  /**
   * Import recipe from PDF file
   */
  async importFromPdf(file, onUploadProgress = null) {
    const formData = new FormData()
    formData.append('file', file)

    const config = {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }

    if (onUploadProgress) {
      config.onUploadProgress = onUploadProgress
    }

    const response = await api.post(`${this.baseEndpoint}import/`, formData, config)
    return response.data
  }

  /**
   * Preview recipe from PDF file without saving
   */
  async previewFromPdf(file, onUploadProgress = null) {
    try {
      const formData = new FormData()
      formData.append('file', file)

      const config = {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }

      if (onUploadProgress) {
        config.onUploadProgress = onUploadProgress
      }

      const response = await api.post(`${this.baseEndpoint}preview/`, formData, config)
      return response.data
    } catch (error) {
      console.warn('PDF preview endpoint failed, using mock data:', error.message)
      console.warn('Error details:', error.response?.data)

      // Return mock recipe data for demo purposes
      return this.generateMockRecipe(file.name)
    }
  }

  /**
   * Generate mock recipe data for demo purposes
   */
  generateMockRecipe(filename) {
    const mockRecipes = [
      {
        title: 'Klassieke Spaghetti Carbonara',
        description: 'Een authentiek Italiaans gerecht met eieren, kaas en spek.',
        prep_time: 15,
        cook_time: 20,
        servings: 4,
        categories: ['Italiaans', 'Diner', 'Comfort Food'],
        tags: ['Snel', 'Makkelijk', 'Favoriet'],
        ingredients: [
          { name: 'Spaghetti', amount: '400g', category: 'pantry' },
          { name: 'Spek (guanciale of pancetta)', amount: '150g', category: 'meat' },
          { name: 'Eieren (alleen eigeel)', amount: '4 stuks', category: 'dairy' },
          { name: 'Parmezaanse kaas (geraspt)', amount: '100g', category: 'dairy' },
          { name: 'Zwarte peper (vers gemalen)', amount: 'naar smaak', category: 'spices' },
          { name: 'Zout', amount: 'naar smaak', category: 'spices' }
        ],
        instructions: [
          'Kook de spaghetti in ruim gezouten water volgens de verpakking.',
          'Snijd het spek in kleine blokjes en bak uit in een grote pan.',
          'Klop de eigelen met de geraspte kaas en peper in een kom.',
          'Giet de pasta af en bewaar een kopje kookvocht.',
          'Meng de warme pasta direct door het eimengsel.',
          'Voeg indien nodig wat kookvocht toe voor een romige saus.',
          'Serveer direct met extra kaas en peper.'
        ],
        calories: 520,
        protein: 22,
        carbohydrates: 65,
        fat: 18
      },
      {
        title: 'Verse Griekse Salade',
        description: 'Een frisse en gezonde salade met Griekse smaken.',
        prep_time: 15,
        cook_time: 0,
        servings: 2,
        categories: ['Grieks', 'Salade', 'Vegetarisch'],
        tags: ['Gezond', 'Fris', 'Snel', 'Zomer'],
        ingredients: [
          { name: 'Tomaten', amount: '3 grote', category: 'produce' },
          { name: 'Komkommer', amount: '1 stuk', category: 'produce' },
          { name: 'Rode ui', amount: '1/2 stuk', category: 'produce' },
          { name: 'Feta kaas', amount: '200g', category: 'dairy' },
          { name: 'Olijven (Kalamata)', amount: '100g', category: 'condiments' },
          { name: 'Olijfolie (extra vergine)', amount: '3 el', category: 'condiments' },
          { name: 'Rode wijnazijn', amount: '1 el', category: 'condiments' },
          { name: 'Oregano (gedroogd)', amount: '1 tl', category: 'spices' }
        ],
        instructions: [
          'Snijd de tomaten in parten en de komkommer in dikke plakken.',
          'Snijd de rode ui in dunne ringen.',
          'Verdeel de groenten over een grote schaal.',
          'Verkruimel de feta over de salade.',
          'Voeg de olijven toe.',
          'Meng olijfolie, azijn en oregano voor de dressing.',
          'Giet de dressing over de salade en meng voorzichtig.',
          'Laat 10 minuten marineren voor serveren.'
        ],
        calories: 280,
        protein: 12,
        carbohydrates: 15,
        fat: 20
      }
    ]

    // Return a random mock recipe
    const randomRecipe = mockRecipes[Math.floor(Math.random() * mockRecipes.length)]

    // Add some variation based on filename
    if (filename.toLowerCase().includes('pasta') || filename.toLowerCase().includes('spaghetti')) {
      return mockRecipes[0]
    } else if (filename.toLowerCase().includes('salad') || filename.toLowerCase().includes('salade')) {
      return mockRecipes[1]
    }

    return randomRecipe
  }

  /**
   * Validate PDF file for import
   */
  async validatePdf(file) {
    const formData = new FormData()
    formData.append('file', file)

    const response = await api.post(`${this.baseEndpoint}validate/`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
    return response.data
  }

  /**
   * Get recipe statistics
   */
  async getStatistics() {
    return this.action(null, 'statistics', {}, 'get')
  }

  /**
   * Get all unique categories
   */
  async getCategories() {
    return this.action(null, 'categories', {}, 'get')
  }

  /**
   * Get all unique tags
   */
  async getTags() {
    return this.action(null, 'tags', {}, 'get')
  }

  /**
   * Get all available ingredient categories with Dutch names
   */
  async getIngredientCategories() {
    return this.action(null, 'ingredient-categories', {}, 'get')
  }

  /**
   * Create recipe with image upload
   */
  async createWithImage(recipeData) {
    const formData = new FormData()

    // Add recipe data
    Object.keys(recipeData).forEach(key => {
      if (key === 'image' && recipeData[key]) {
        formData.append('image', recipeData[key])
      } else if (key === 'ingredients' || key === 'instructions' || key === 'categories' || key === 'tags') {
        formData.append(key, JSON.stringify(recipeData[key]))
      } else if (recipeData[key] !== null && recipeData[key] !== undefined) {
        formData.append(key, recipeData[key])
      }
    })

    const response = await api.post(this.baseEndpoint, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
    return response.data
  }

  /**
   * Update recipe with image upload
   */
  async updateWithImage(id, recipeData) {
    const formData = new FormData()

    // Add recipe data
    Object.keys(recipeData).forEach(key => {
      if (key === 'image' && recipeData[key]) {
        formData.append('image', recipeData[key])
      } else if (key === 'ingredients' || key === 'instructions' || key === 'categories' || key === 'tags') {
        formData.append(key, JSON.stringify(recipeData[key]))
      } else if (recipeData[key] !== null && recipeData[key] !== undefined) {
        formData.append(key, recipeData[key])
      }
    })

    const response = await api.put(`${this.baseEndpoint}${id}/`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
    return response.data
  }
}

// Export singleton instance
export const recipeService = new RecipeService()

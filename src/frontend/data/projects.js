import { Project } from '../models/Project.js'
import projectData from './projects.json'

export const projects = projectData.map((project) => new Project(project))
